import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import NavBar from "@/components/NavBar";
import SiteFooter from "@/components/SiteFooter";
import ViewTracker from "@/components/ViewTracker";
import ArticleView from "@/components/ArticleView";
import { BASE_URL, metaFor, parseJson, publishedWhere, type BlogSource } from "@/lib/blog";

export const revalidate = 300;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  return prisma.blogPost
    .findFirst({ where: { slug, ...publishedWhere() }, include: { category: true } })
    .catch(() => null);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await load(slug);
  if (!post) return { title: "Artikel nicht gefunden – GoldeneRezepte", robots: { index: false } };
  const m = metaFor(post);
  const url = `${BASE_URL}/kuechenwissen/${post.slug}`;
  return {
    title: `${m.title} – GoldeneRezepte`,
    description: m.description,
    alternates: { canonical: url },
    openGraph: { title: m.title, description: m.description, url, type: "article", images: post.imageUrl ? [{ url: post.imageUrl }] : [], publishedTime: post.publishedAt?.toISOString() },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await load(slug);
  if (!post) notFound();

  const sources = parseJson<BlogSource[]>(post.sources, []);
  const url = `${BASE_URL}/kuechenwissen/${post.slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: metaFor(post).description,
    ...(post.imageUrl ? { image: [post.imageUrl] } : {}),
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Person", name: post.authorName, url: `${BASE_URL}/ueber-uns` },
    publisher: { "@type": "Organization", name: "GoldeneRezepte", url: BASE_URL },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    ...(post.category ? { articleSection: post.category.name } : {}),
    ...(sources.length ? { citation: sources.map((s) => s.url) } : {}),
    inLanguage: "de-DE",
  };

  return (
    <>
      <NavBar />
      <ViewTracker slug={post.slug} api="blog-views" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <ArticleView post={post} />
      <SiteFooter />
    </>
  );
}
