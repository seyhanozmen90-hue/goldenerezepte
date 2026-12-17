import { prisma } from "./prisma";

export const BASE_URL = "https://goldene-rezepte.com";
// Diese Slugs würden mit festen Routen kollidieren.
export const RESERVED_SLUGS = new Set(["kategorie", "neu", "admin", "api"]);

export type BlogSource = { label: string; url: string };

export function slugifyDe(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function parseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

// Öffentlich sichtbar = veröffentlicht UND Veröffentlichungsdatum erreicht. Entwürfe sind nie öffentlich.
export function publishedWhere(now = new Date()) {
  return { status: "published", publishedAt: { lte: now } } as const;
}

export async function getPublishedPosts(categorySlug?: string) {
  return prisma.blogPost.findMany({
    where: { ...publishedWhere(), ...(categorySlug ? { category: { slug: categorySlug } } : {}) },
    orderBy: { publishedAt: "desc" },
    include: { category: true },
  });
}

export async function getCategoriesWithCounts() {
  const cats = await prisma.blogCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  const posts = await prisma.blogPost.findMany({ where: publishedWhere(), select: { categoryId: true } });
  return cats
    .map((c) => ({ ...c, count: posts.filter((p) => p.categoryId === c.id).length }))
    .filter((c) => c.count > 0);
}

export function metaFor(post: { title: string; excerpt: string; seoTitle: string | null; metaDescription: string | null }) {
  return {
    title: post.seoTitle?.trim() || post.title,
    description: post.metaDescription?.trim() || post.excerpt,
  };
}
