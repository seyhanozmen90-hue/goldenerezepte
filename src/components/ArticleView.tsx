import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { renderMarkdown } from "@/lib/markdown";
import { parseJson, type BlogSource } from "@/lib/blog";
import RecipeCard from "@/components/RecipeCard";

type Post = {
  title: string; excerpt: string; content: string; imageUrl: string | null; imageAlt: string | null;
  authorName: string; publishedAt: Date | null; sources: string | null; relatedRecipes: string | null;
  category: { name: string; slug: string } | null;
};

export default async function ArticleView({ post, preview = false }: { post: Post; preview?: boolean }) {
  const sources = parseJson<BlogSource[]>(post.sources, []);
  const ids = parseJson<number[]>(post.relatedRecipes, []);
  const related = ids.length
    ? await prisma.recipe.findMany({
        where: { id: { in: ids }, published: true },
        select: { id: true, slug: true, title: true, description: true, category: true, prepTime: true, cookTime: true, imageUrl: true, bakeTime: true, chillTime: true, restTime: true, proofTime: true, marinateTime: true, freezeTime: true, totalTimeMinutes: true, timeNote: true, timesEstimated: true },
      })
    : [];
  const dateLabel = post.publishedAt?.toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric", timeZone: "Europe/Berlin" });

  return (
    <article className="recipe-detail-body blog-article">
      {preview && (
        <div className="steps-note" style={{ marginBottom: "1.5rem" }}>
          <strong>Vorschau (önizleme)</strong>
          <p>Diese Ansicht ist nur für dich sichtbar und wird nicht von Suchmaschinen indexiert.</p>
        </div>
      )}
      {post.category && (
        <div className="recipe-card-category" style={{ marginBottom: "0.5rem" }}>
          <Link href={`/kuechenwissen/kategorie/${post.category.slug}`}>{post.category.name}</Link>
        </div>
      )}
      <h1 style={{ marginBottom: "0.75rem" }}>{post.title}</h1>
      <p className="recipe-byline">
        Von <Link href="/ueber-uns" style={{ color: "var(--gold)" }}>{post.authorName}</Link>
        {dateLabel && <> · <time dateTime={post.publishedAt!.toISOString().split("T")[0]}>{dateLabel}</time></>}
      </p>
      <p className="recipe-description">{post.excerpt}</p>
      {post.imageUrl && (
        <figure>
          <div className="recipe-image">
            <Image src={post.imageUrl} alt={post.imageAlt || post.title} fill priority sizes="(max-width: 860px) 100vw, 820px" style={{ objectFit: "cover" }} />
          </div>
          {/* Titelbilder aus den Artikelpaketen (Dateiname "blog-…") sind KI-Illustrationen. */}
          {post.imageUrl.includes("/recipe-images/blog-") && <figcaption className="blog-image-note">Symbolbild (KI-generiert)</figcaption>}
        </figure>
      )}
      {renderMarkdown(post.content)}

      {sources.length > 0 && (
        <>
          <h2 className="recipe-section-title">Quellen</h2>
          <ol className="blog-sources">
            {sources.map((s, i) => (
              <li key={i}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>
            ))}
          </ol>
        </>
      )}

      {related.length > 0 && (
        <>
          <h2 className="recipe-section-title">Passende Rezepte</h2>
          <div className="recipes-grid">{related.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
        </>
      )}

      <Link href="/kuechenwissen" className="btn btn-outline" style={{ marginTop: "2rem" }}>← Zurück zum Küchenwissen</Link>
    </article>
  );
}
