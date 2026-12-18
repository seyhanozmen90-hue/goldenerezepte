import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { slugRedirects } from "@/lib/slugRedirects";
import ReaderPhotos from "@/components/ReaderPhotos";
import RecipeActions from "@/components/RecipeActions";
import RecipeIngredients from "@/components/RecipeIngredients";
import NavBar from "@/components/NavBar";
import ViewTracker from "@/components/ViewTracker";
import { timeRows, servingsLabel, schemaTimes, cardTimeLabel } from "@/lib/times";
import { findRelated } from "@/lib/related";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import ImageNote from "@/components/ImageNote";

export const revalidate = 3600;
export const dynamicParams = true;

const BASE_URL = "https://goldene-rezepte.com";

export async function generateStaticParams() {
  const recipes = await prisma.recipe.findMany({ where: { published: true }, select: { slug: true } });
  return recipes.map((r) => ({ slug: r.slug }));
}

type Props = { params: Promise<{ slug: string }> };

// Strips list markers ("•", "-", "👉") and tabs carried over from pasted recipes.
function cleanLine(line: string): string {
  return line.replace(/^[\s•\-*·▪👉]+/u, "").replace(/\t/g, " ").trim();
}

// Ingredient lines like "Für den Teig" or "Zum Servieren:" are group headings, not ingredients.
function isGroupHeading(line: string): boolean {
  return !/^\d/.test(line) && (/:$/.test(line) || /^(Für|Zum|Zur|Außerdem)\b/.test(line) || /^Optional$/i.test(line) || /^\(.*\)$/.test(line)) && line.length < 60;
}

// Kurze Zeilen ohne Satzzeichen ("Teig vorbereiten", "Backen") sind Zwischenüberschriften, keine Schritte.
function isStepHeading(line: string): boolean {
  return line.length < 45 && line.split(/\s+/).length <= 5 && !/[.!?]$/.test(line);
}

// Abschnitte wie "Tipp" oder "Serviertipps" am Ende sind Hinweise, keine Arbeitsschritte.
const NOTE_HEADING = /^(unser\s+)?(tipp|tipps|hinweis|hinweise|serviertipp|serviertipps|servierempfehlung)\s*:?$/i;
const NOTE_LINE = /^(unser\s+)?(tipp|hinweis)\s*:/i;

type StepGroup = { title: string | null; steps: string[] };

function structureSteps(lines: string[]): { groups: StepGroup[]; notes: string[] } {
  const groups: StepGroup[] = [{ title: null, steps: [] }];
  const notes: string[] = [];
  let inNotes = false;
  for (const line of lines) {
    if (NOTE_HEADING.test(line)) { inNotes = true; continue; }
    if (inNotes || NOTE_LINE.test(line)) { notes.push(line.replace(NOTE_LINE, "").trim()); continue; }
    if (isStepHeading(line)) { groups.push({ title: line.replace(/:$/, ""), steps: [] }); continue; }
    groups[groups.length - 1].steps.push(line);
  }
  return { groups: groups.filter((g) => g.steps.length > 0), notes };
}

// Küche für das Recipe-Schema; Standard bleibt die deutsche Küche.
function cuisineFor(title: string): string {
  const t = title.toLowerCase();
  if (/soljanka|schaschlik|pelmeni|borschtsch/.test(t)) return "Osteuropäische Küche";
  if (/burger|brownie|pancake|cheesecake|fudge|s'mores/.test(t)) return "Amerikanische Küche";
  if (/pizza|pasta|spaghetti|lasagne|tiramisu|mozzarella|calzone|tortellini|cannoli|ricotta|bruschetta/.test(t)) return "Italienische Küche";
  if (/langos/.test(t)) return "Ungarische Küche";
  if (/krempita/.test(t)) return "Balkanküche";
  if (/baguette|brioche|croissant|quiche|crêpe|croque|französisch|flammkuchen/.test(t)) return "Französische Küche";
  return "Deutsche Küche";
}

function parseJson<T>(value: string | null): T | null {
  if (!value) return null;
  try { return JSON.parse(value) as T; } catch { return null; }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const recipe = await prisma.recipe.findUnique({ where: { slug, published: true } });
  if (!recipe) return { title: "Rezept nicht gefunden – GoldeneRezepte" };
  const url = `${BASE_URL}/rezepte/${slug}`;
  return {
    title: `${recipe.title} – GoldeneRezepte`,
    description: recipe.description,
    alternates: { canonical: url },
    openGraph: {
      title: recipe.title,
      description: recipe.description,
      url,
      images: recipe.imageUrl ? [{ url: recipe.imageUrl }] : [],
      type: "article",
    },
  };
}

export default async function RezeptDetailPage({ params }: Props) {
  const { slug } = await params;
  const recipe = await prisma.recipe.findUnique({ where: { slug, published: true } });
  if (!recipe) {
    // Old, long slugs were shortened: send visitors and crawlers to the new URL (301).
    const target = slugRedirects[slug];
    if (target) permanentRedirect(`/rezepte/${target}`);
    notFound();
  }

  const ingredients: string[] = JSON.parse(recipe.ingredients).map(cleanLine).filter(Boolean);
  const { groups: stepGroups, notes: stepNotes } = structureSteps(
    JSON.parse(recipe.steps).map(cleanLine).filter(Boolean)
  );
  const tips: string[] = parseJson<string[]>(recipe.tips) ?? [];
  const faq: { q: string; a: string }[] = parseJson<{ q: string; a: string }[]>(recipe.faq) ?? [];
  // Affiliate-Empfehlungen (Awin), als „Anzeige“ gekennzeichnet. Vorübergehend ausgeblendet (SHOW_AFFILIATE = false),
  // bis die Cookie-Einwilligung für das Awin-Tracking geklärt ist. Die Daten bleiben in der Datenbank erhalten.
  const SHOW_AFFILIATE = false;
  const products: { name: string; shop: string; url: string; note: string }[] = SHOW_AFFILIATE
    ? parseJson<{ name: string; shop: string; url: string; note: string }[]>(recipe.products) ?? []
    : [];

  // Ähnliche Rezepte: nach süß/herzhaft, Rezepttyp, Hauptzutaten und Titelwörtern (siehe src/lib/related.ts).
  const pool = await prisma.recipe.findMany({
    where: { published: true },
    orderBy: { id: "asc" },
    select: { id: true, slug: true, title: true, description: true, category: true, ingredients: true, prepTime: true, cookTime: true, imageUrl: true, bakeTime: true, chillTime: true, restTime: true, proofTime: true, marinateTime: true, freezeTime: true, totalTimeMinutes: true, timeNote: true, timesReviewed: true, timesEstimated: true, servingsUnit: true, },
  });
  const similarRecipes = findRelated(pool.find((r) => r.id === recipe.id) ?? { ...recipe, ingredients: recipe.ingredients }, pool, 6);

  const publishedLabel = recipe.createdAt.toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric", timeZone: "Europe/Berlin" });
  const rows = timeRows(recipe, recipe.category);
  const servingsText = servingsLabel(recipe);
  const recipeUrl = `${BASE_URL}/rezepte/${slug}`;
  const stepImage = recipe.imageUrl ? [{ "@type": "ImageObject", url: recipe.imageUrl }] : undefined;
  let stepNo = 0;
  const howToSteps = stepGroups.map((g) => ({
    title: g.title,
    steps: g.steps.map((s) => {
      stepNo += 1;
      return {
        "@type": "HowToStep",
        position: stepNo,
        name: s.split(" ").slice(0, 6).join(" ").replace(/[,.]$/, "") || `Schritt ${stepNo}`,
        text: s,
        url: `${recipeUrl}#schritt-${stepNo}`,
        ...(stepImage ? { image: stepImage } : {}),
      };
    }),
  }));
  const hasSections = stepGroups.some((g) => g.title);
  const schemaOrg = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    url: recipeUrl,
    description: recipe.description,
    image: recipe.imageUrl ? [recipe.imageUrl] : undefined,
    recipeCategory: recipe.category,
    recipeCuisine: cuisineFor(recipe.title),
    keywords: `${recipe.category}, Rezept, Deutsche Küche, Hausmannskost, GoldeneRezepte`,
    recipeIngredient: ingredients.filter((ing) => !isGroupHeading(ing)),
    recipeInstructions: hasSections
      ? howToSteps.map((g, i) => ({
          "@type": "HowToSection",
          name: g.title ?? "Vorbereitung",
          position: i + 1,
          itemListElement: g.steps,
        }))
      : howToSteps.flatMap((g) => g.steps),
    // Zeiten stammen aus denselben Feldern wie die sichtbare Anzeige; totalTime nur, wenn die Gesamtzeit exakt ist.
    ...schemaTimes(recipe),
    ...(recipe.servings > 0 ? { recipeYield: [String(recipe.servings), `${recipe.servings} ${recipe.servingsUnit === "Stück" ? "Stück" : "Portionen"}`] } : {}),
    author: { "@type": "Person", name: "Seyhan", url: `${BASE_URL}/ueber-uns` },
    publisher: { "@type": "Organization", name: "GoldeneRezepte", url: BASE_URL },
    datePublished: recipe.createdAt.toISOString().split("T")[0],
    // Echtes inhaltliches Änderungsdatum; updatedAt ändert sich bei jedem Seitenaufruf (Zähler) und ist dafür ungeeignet.
    dateModified: (recipe.contentUpdatedAt ?? recipe.createdAt).toISOString().split("T")[0],
  };

  return (
    <>
      <NavBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrg) }}
      />

      <ViewTracker slug={slug} />
      <div className="recipe-detail-body">
        <div className="recipe-card-category" style={{ marginBottom: "0.5rem" }}>{recipe.category}</div>
        <h1 style={{ marginBottom: "0.75rem" }}>{recipe.title}</h1>
        <p className="recipe-byline">
          Von <Link href="/ueber-uns" style={{ color: "var(--gold)" }}>Seyhan</Link>
          {" · "}Veröffentlicht am <time dateTime={recipe.createdAt.toISOString().split("T")[0]}>{publishedLabel}</time>
          {recipe.contentUpdatedAt && (<>{" · "}Aktualisiert am <time dateTime={recipe.contentUpdatedAt.toISOString().split("T")[0]}>{recipe.contentUpdatedAt.toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric", timeZone: "Europe/Berlin" })}</time></>)}
        </p>
        <p className="recipe-description">{recipe.description}</p>

        <div className="recipe-image">
          {recipe.imageUrl ? (
            <Image src={recipe.imageUrl} alt={recipe.title} fill priority sizes="(max-width: 860px) 100vw, 820px" style={{ objectFit: "cover" }} />
          ) : (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", fontSize: "5rem" }} aria-label="Kein Bild verfügbar">🍽️</div>
          )}
        </div>

        {(rows.length > 0 || servingsText) && (
          <div className="recipe-meta" style={{ marginBottom: "1rem" }}>
            {rows.map((r) => (
              <span key={r.label}>{r.icon} {r.label}: {r.value}</span>
            ))}
            {servingsText && <span>🍽 {servingsText}</span>}
          </div>
        )}

        <RecipeActions />

        <h2 className="recipe-section-title" id="zutaten">Zutaten</h2>
        <RecipeIngredients
          lines={ingredients.map((text) => ({ text, heading: isGroupHeading(text) }))}
          baseServings={recipe.servings}
          category={recipe.category}
          unit={recipe.servingsUnit === "Stück" ? "Stück" : "Portionen"}
        />

        <h2 className="recipe-section-title">Zubereitung</h2>
        {howToSteps.map((g, gi) => (
          <div key={gi}>
            {g.title && <h3 className="steps-subtitle">{g.title}</h3>}
            <ol className="steps-list" start={g.steps[0].position}>
              {g.steps.map((s) => (
                <li key={s.position} id={`schritt-${s.position}`}>
                  <span className="step-no" aria-hidden="true">{s.position}</span>
                  <span>{s.text}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}

        {stepNotes.length > 0 && (
          <div className="steps-note">
            <strong>Tipp</strong>
            {stepNotes.map((n, i) => <p key={i}>{n}</p>)}
          </div>
        )}

        {products.length > 0 && (
          <aside className="product-box" aria-label="Empfohlene Küchenhelfer (Anzeige)">
            <div className="product-box-head">
              <strong>Empfohlene Küchenhelfer</strong>
              <span className="product-box-label">Anzeige</span>
            </div>
            <ul>
              {products.map((p, i) => (
                <li key={i}>
                  <a href={p.url} target="_blank" rel="sponsored nofollow noopener">{p.name}*</a>
                  <span className="product-box-shop"> bei {p.shop}</span>
                  {p.note && <p>{p.note}</p>}
                </li>
              ))}
            </ul>
            <p className="product-box-disclaimer">
              *Affiliate-Link: Kaufst du über diesen Link ein, erhalte ich eine kleine Provision. Für dich
              ändert sich der Preis nicht. Was beim Klick passiert, steht in der{" "}
              <a href="/datenschutz#awin">Datenschutzerklärung</a>.
            </p>
          </aside>
        )}

        {recipe.story && (
          <>
            <h2 className="recipe-section-title">Wissenswertes</h2>
            {recipe.story.split("\n\n").map((para, i) => (
              <p key={i} className="recipe-description">{para}</p>
            ))}
          </>
        )}

        {tips.length > 0 && (
          <>
            <h2 className="recipe-section-title">Tipps & Variationen</h2>
            <ul className="ingredients-list">
              {tips.map((tip, i) => <li key={i}>{tip}</li>)}
            </ul>
          </>
        )}

        {faq.length > 0 && (
          <>
            <h2 className="recipe-section-title">Häufige Fragen</h2>
            {faq.map((item, i) => (
              <div key={i} style={{ marginBottom: "1.25rem" }}>
                <h3 style={{ fontSize: "1.05rem", marginBottom: "0.4rem" }}>{item.q}</h3>
                <p className="recipe-description" style={{ margin: 0 }}>{item.a}</p>
              </div>
            ))}
          </>
        )}

        <ReaderPhotos recipeId={recipe.id} />

        <Link href="/rezepte" className="btn btn-outline no-print" style={{ marginTop: "1rem" }}>
          ← Zurück zur Übersicht
        </Link>
      </div>

      {similarRecipes.length > 0 && (
        <div className="similar-section" style={{ background: "var(--bg2)", borderTop: "1px solid var(--border)", padding: "3rem 0" }}>
          <div className="container">
            <h2 className="section-title" style={{ marginBottom: "0.5rem" }}>Ähnliche Rezepte</h2>
            <p className="section-subtitle">Weitere Rezepte, die dir gefallen könnten</p>
            <div className="recipes-grid">
              {similarRecipes.map((r) => (
                <Link href={`/rezepte/${r.slug}`} key={r.slug}>
                  <div className="recipe-card">
                    <div className="recipe-card-img">
                      {r.imageUrl ? (
                        <Image src={r.imageUrl} alt={r.title} fill sizes="400px" style={{ objectFit: "cover" }} />
                      ) : (
                        <span>🍽️</span>
                      )}
                    </div>
                    <div className="recipe-card-body">
                      <div className="recipe-card-category">{r.category}</div>
                      <div className="recipe-card-title">{r.title}</div>
                      <div className="recipe-card-desc">{r.description}</div>
                      {cardTimeLabel(r) && (
                        <div className="recipe-meta">
                          <span>⏱ {cardTimeLabel(r)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <footer>
        <div className="footer-grid">
          <div>
            <div className="footer-logo">GoldeneRezepte</div>
            <p className="footer-desc">Schnell, einfach und lecker – Rezepte für jeden Tag.</p>
          </div>
          <div>
            <div className="footer-title">Info</div>
            <ul className="footer-links">
              <li><Link href="/ueber-uns">Über uns</Link></li>
              <li><Link href="/kontakt">Kontakt</Link></li>
              <li><Link href="/impressum">Impressum</Link></li>
              <li><Link href="/datenschutz">Datenschutz</Link></li>
              <li><CookieSettingsLink /></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} GoldeneRezepte</div>
        <ImageNote />
      </footer>
    </>
  );
}
