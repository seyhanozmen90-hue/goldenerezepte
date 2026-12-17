import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { getCategoriesWithCounts, getPublishedPosts } from "@/lib/blog";

// ISR'de takılı kalıp yeni tarifleri göstermiyordu; her istekte güncel üretilsin.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const recipes = await prisma.recipe.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
  });

  // Nur veröffentlichte Artikel und Kategorien mit mindestens einem Artikel; Entwürfe und leere Seiten fehlen bewusst.
  const posts = await getPublishedPosts().catch(() => []);
  const cats = await getCategoriesWithCounts().catch(() => []);
  const blogUrls = [
    ...posts.map((p) => ({ url: `https://goldene-rezepte.com/kuechenwissen/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...cats.map((c) => ({ url: `https://goldene-rezepte.com/kuechenwissen/kategorie/${c.slug}`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.5 })),
  ];

  const recipeUrls = recipes.map((r) => ({
    url: `https://goldene-rezepte.com/rezepte/${r.slug}`,
    lastModified: r.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    ...blogUrls,
    {
      url: "https://goldene-rezepte.com",
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1,
    },
    {
      url: "https://goldene-rezepte.com/rezepte",
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 0.9,
    },
    {
      url: "https://goldene-rezepte.com/kuechenwissen",
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    },
    {
      url: "https://goldene-rezepte.com/wochenplan",
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    },
    {
      url: "https://goldene-rezepte.com/ueber-uns",
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    },
    {
      url: "https://goldene-rezepte.com/kontakt",
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    },
    {
      url: "https://goldene-rezepte.com/impressum",
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.3,
    },
    {
      url: "https://goldene-rezepte.com/datenschutz",
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.3,
    },
    ...recipeUrls,
  ];
}
