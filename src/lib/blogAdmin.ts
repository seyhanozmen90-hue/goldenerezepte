import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { RESERVED_SLUGS, slugifyDe } from "./blog";

export const MIN_PUBLISH_CONTENT = 400;

// Gemeinsame Prüfung und Normalisierung der Eingabe (POST und PUT).
export async function normalize(body: Record<string, unknown>, existingId?: number) {
  const title = String(body.title ?? "").trim();
  const excerpt = String(body.excerpt ?? "").trim();
  const content = String(body.content ?? "");
  const status = body.status === "published" ? "published" : "draft";
  const slug = slugifyDe(String(body.slug || title));
  const errors: string[] = [];

  if (!title) errors.push("Titel fehlt (başlık gerekli)");
  if (!slug) errors.push("Slug fehlt");
  if (RESERVED_SLUGS.has(slug)) errors.push(`Slug "${slug}" ist reserviert`);
  if (slug) {
    const clash = await prisma.blogPost.findUnique({ where: { slug } });
    if (clash && clash.id !== existingId) errors.push(`Slug "${slug}" wird bereits verwendet`);
  }
  if (status === "published") {
    if (excerpt.length < 40) errors.push("Zum Veröffentlichen: Kurzbeschreibung mind. 40 Zeichen");
    if (content.trim().length < MIN_PUBLISH_CONTENT) errors.push(`Zum Veröffentlichen: Text mind. ${MIN_PUBLISH_CONTENT} Zeichen (boş sayfa yayınlanamaz)`);
  }

  const sources = (Array.isArray(body.sources) ? body.sources : [])
    .map((s: any) => ({ label: String(s?.label ?? "").trim(), url: String(s?.url ?? "").trim() }))
    .filter((s) => s.label && /^https?:\/\//i.test(s.url));
  const relatedRecipes = (Array.isArray(body.relatedRecipes) ? body.relatedRecipes : []).map(Number).filter((n) => Number.isInteger(n) && n > 0);

  let publishedAt: Date | null = null;
  if (status === "published") {
    const d = body.publishedAt ? new Date(String(body.publishedAt)) : new Date();
    publishedAt = isNaN(d.getTime()) ? new Date() : d;
  }

  return {
    errors,
    data: {
      slug, title, excerpt, content,
      imageUrl: String(body.imageUrl ?? "").trim() || null,
      imageAlt: String(body.imageAlt ?? "").trim() || null,
      categoryId: body.categoryId ? Number(body.categoryId) : null,
      seoTitle: String(body.seoTitle ?? "").trim() || null,
      metaDescription: String(body.metaDescription ?? "").trim() || null,
      authorName: String(body.authorName ?? "").trim() || "Seyhan",
      status, publishedAt,
      sources: sources.length ? JSON.stringify(sources) : null,
      relatedRecipes: relatedRecipes.length ? JSON.stringify(relatedRecipes) : null,
    },
  };
}

export function revalidateBlog(slug?: string) {
  revalidatePath("/kuechenwissen");
  revalidatePath("/kuechenwissen/kategorie/[slug]", "page");
  if (slug) revalidatePath(`/kuechenwissen/${slug}`);
  revalidatePath("/");
}

