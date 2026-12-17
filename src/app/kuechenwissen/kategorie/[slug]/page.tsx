import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import NavBar from "@/components/NavBar";
import SiteFooter from "@/components/SiteFooter";
import BlogCard from "@/components/BlogCard";
import { BASE_URL, getPublishedPosts } from "@/lib/blog";

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cat = await prisma.blogCategory.findUnique({ where: { slug } }).catch(() => null);
  const posts = cat ? await getPublishedPosts(slug).catch(() => []) : [];
  // Leere Kategorien werden nicht indexiert.
  if (!cat || posts.length === 0) return { title: "Küchenwissen – GoldeneRezepte", robots: { index: false } };
  return {
    title: `${cat.name} – Küchenwissen – GoldeneRezepte`,
    description: cat.description || `Artikel zum Thema ${cat.name} im Küchenwissen von GoldeneRezepte.`,
    alternates: { canonical: `${BASE_URL}/kuechenwissen/kategorie/${slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const cat = await prisma.blogCategory.findUnique({ where: { slug } }).catch(() => null);
  if (!cat) notFound();
  const posts = await getPublishedPosts(slug).catch(() => []);
  if (posts.length === 0) notFound();
  return (
    <>
      <NavBar />
      <div className="container section">
        <p className="section-subtitle"><Link href="/kuechenwissen" style={{ color: "var(--gold)" }}>Küchenwissen</Link> / {cat.name}</p>
        <h1 className="section-title">{cat.name}</h1>
        {cat.description && <p className="section-subtitle">{cat.description}</p>}
        <div className="blog-grid">{posts.map((p) => <BlogCard key={p.id} post={p} />)}</div>
      </div>
      <SiteFooter />
    </>
  );
}
