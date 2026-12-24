import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import NavBar from "@/components/NavBar";
import RecipeCard from "@/components/RecipeCard";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import ImageNote from "@/components/ImageNote";
import { isQuick, seasonalPicks, type HomeRecipe } from "@/lib/home";

export const revalidate = 600;

export const metadata: Metadata = {
  title: "Goldene Rezepte für jeden Tag",
  description: "Schnell, einfach und zum Verlieben – Rezepte, die wirklich gelingen.",
  alternates: { canonical: "https://goldene-rezepte.com" },
  openGraph: {
    title: "Goldene Rezepte für jeden Tag",
    description: "Schnell, einfach und zum Verlieben – Rezepte, die wirklich gelingen.",
    url: "https://goldene-rezepte.com",
    siteName: "GoldeneRezepte",
    images: [
      {
        url: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200",
        width: 1200,
        height: 630,
        alt: "Goldene Rezepte für jeden Tag",
      },
    ],
    type: "website",
    locale: "de_DE",
  },
  twitter: {
    card: "summary_large_image",
    title: "Goldene Rezepte für jeden Tag",
    description: "Schnell, einfach und zum Verlieben – Rezepte, die wirklich gelingen.",
    images: ["https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200"],
  },
};

const CATEGORIES = ["Hauptgerichte", "Vorspeisen", "Desserts", "Suppen", "Salate", "Backen"];
const CAT_ICON: Record<string, string> = { Hauptgerichte: "🥩", Vorspeisen: "🥗", Desserts: "🍰", Suppen: "🍲", Salate: "🥬", Backen: "🥐" };

function Section({ title, subtitle, href, linkLabel, children, alt }: { title: string; subtitle?: string; href?: string; linkLabel?: string; children: React.ReactNode; alt?: boolean }) {
  return (
    <section className={alt ? "home-section home-section-alt" : "home-section"}>
      <div className="container">
        <div className="home-section-head">
          <div>
            <h2 className="section-title">{title}</h2>
            {subtitle && <p className="section-subtitle">{subtitle}</p>}
          </div>
          {href && <Link href={href} className="home-section-link">{linkLabel ?? "Alle ansehen"} →</Link>}
        </div>
        {children}
      </div>
    </section>
  );
}

export default async function HomePage() {
  const all = (await prisma.recipe.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    select: { id: true, slug: true, title: true, description: true, category: true, prepTime: true, cookTime: true, imageUrl: true, views: true, steps: true, tips: true, bakeTime: true, chillTime: true, restTime: true, proofTime: true, marinateTime: true, freezeTime: true, totalTimeMinutes: true, timeNote: true, timesReviewed: true, timesEstimated: true, servingsUnit: true, },
  })) as HomeRecipe[];

  // Jede Rubrik zeigt 6 Rezepte (zwei volle Reihen bei drei Spalten). Gibt es weniger, wird auf volle Reihen gekürzt.
  const fit = <T,>(items: T[]): T[] => items.slice(0, Math.floor(Math.min(items.length, 6) / 3) * 3);
  const popular = fit([...all].sort((a, b) => b.views - a.views));
  const quick = fit(all.filter(isQuick));
  const seasonalRaw = seasonalPicks(all, new Date(), 6);
  const seasonal = seasonalRaw && fit(seasonalRaw.items).length >= 3 ? { label: seasonalRaw.label, items: fit(seasonalRaw.items) } : null;
  const newest = fit(all);

  const readerPhotos = await prisma.readerPhoto
    .findMany({ where: { status: "approved" }, orderBy: { createdAt: "desc" }, take: 6 })
    .catch(() => []);
  const photoRecipes = readerPhotos.length
    ? await prisma.recipe.findMany({ where: { id: { in: readerPhotos.map((p) => p.recipeId) }, published: true }, select: { id: true, slug: true, title: true } })
    : [];
  const photoRecipeById = new Map(photoRecipes.map((r) => [r.id, r]));

  return (
    <>
      <NavBar />

      <header className="hero hero-compact">
        <h1>Goldene <em>Rezepte</em> für jeden Tag</h1>
        <p>Alltagstaugliche Rezepte mit genauen Mengen, klaren Schritten und hilfreichen Tipps – damit sie dir sicher gelingen.</p>
        <form action="/rezepte" method="get" className="hero-search" role="search">
          <label htmlFor="home-search" className="sr-only">Rezept suchen</label>
          <input id="home-search" type="search" name="suche" placeholder="Rezept suchen, z. B. Apfelkuchen" autoComplete="off" />
          <button type="submit" className="btn btn-primary">Suchen</button>
        </form>
      </header>

      <div className="home-categories">
        <div className="container">
          <div className="home-cat-grid">
            {CATEGORIES.map((c) => (
              <Link key={c} href={`/rezepte?kategorie=${encodeURIComponent(c)}`} className="home-cat">
                <span aria-hidden="true">{CAT_ICON[c]}</span>
                {c}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <Section title="Neueste Rezepte" subtitle="Frisch hinzugefügt" href="/rezepte" linkLabel="Alle Rezepte">
        <div className="recipes-grid">{newest.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
      </Section>

      <Section title="Beliebte Rezepte" subtitle="Die am häufigsten aufgerufenen Rezepte" href="/rezepte" linkLabel="Alle Rezepte" alt>
        <div className="recipes-grid">{popular.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
      </Section>

      {quick.length >= 3 && (
        <Section title="Schnelle Rezepte" subtitle="In maximal 30 Minuten fertig, ohne lange Wartezeit">
          <div className="recipes-grid">{quick.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
        </Section>
      )}

      {seasonal && (
        <Section title="Saisonale Rezepte" subtitle={`Passend zur Jahreszeit: ${seasonal.label}`} alt>
          <div className="recipes-grid">{seasonal.items.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
        </Section>
      )}

      <Section title="Wochenplan" subtitle="Sieben Abendessen für die Woche – jede Woche neu zusammengestellt" href="/wochenplan" linkLabel="Zum Wochenplan">
        <p className="home-teaser">Von Montag bis Sonntag ein Vorschlag aus meiner Sammlung, mit Zubereitungszeit und direktem Link zum Rezept.</p>
      </Section>

      <Section title="Küchenwissen" subtitle="Grundlagen, die beim Kochen und Backen helfen" href="/kuechenwissen" linkLabel="Zum Küchenwissen" alt>
        <p className="home-teaser">Mehlsorten, Backpulver oder Natron, Hefe umrechnen, Temperaturen und Maße: kurz und verständlich erklärt.</p>
      </Section>

      <Section title="Über mich">
        <div className="home-about">
          <p>
            Ich bin Seyhan. Kochen habe ich bei meiner Mutter gelernt, die deutsche Hausmannskost später für mich
            entdeckt. Hier sammle ich alltagstaugliche Rezepte – von Aufläufen und Suppen bis zu Kuchen und
            Desserts – mit genauen Mengen, Zeiten und Tipps, damit sie dir sicher gelingen.
          </p>
          <Link href="/ueber-uns" className="btn btn-outline">Mehr über mich</Link>
        </div>
      </Section>

      {readerPhotos.length > 0 && (
        <Section title="Leserfotos" subtitle="Nachgekocht von Besucherinnen und Besuchern dieser Seite" alt>
          <div className="reader-photo-grid">
            {readerPhotos.map((p) => {
              const r = photoRecipeById.get(p.recipeId);
              if (!r) return null;
              return (
                <figure key={p.id}>
                  <Link href={`/rezepte/${r.slug}`}>
                    <Image src={p.url} alt={`Nachgekocht${p.name ? ` von ${p.name}` : ""}: ${r.title}`} width={400} height={300} style={{ width: "100%", height: "auto" }} loading="lazy" />
                  </Link>
                  <figcaption>
                    <strong>{p.name ?? "Ein Leser"}</strong>
                    <span><Link href={`/rezepte/${r.slug}`}>{r.title}</Link></span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </Section>
      )}

      <footer>
        <div className="footer-grid">
          <div>
            <div className="footer-logo">GoldeneRezepte</div>
            <p className="footer-desc">Schnell, einfach und lecker – Rezepte für jeden Tag.</p>
          </div>
          <div>
            <div className="footer-title">Kategorien</div>
            <ul className="footer-links">
              {CATEGORIES.map((c) => (
                <li key={c}>
                  <Link href={`/rezepte?kategorie=${encodeURIComponent(c)}`}>{c}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="footer-title">Info</div>
            <ul className="footer-links">
              <li><Link href="/ueber-uns">Über mich</Link></li>
              <li><Link href="/kontakt">Kontakt</Link></li>
              <li><Link href="/impressum">Impressum</Link></li>
              <li><Link href="/datenschutz">Datenschutz</Link></li>
              <li><CookieSettingsLink /></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">© {new Date().getFullYear()} GoldeneRezepte – Alle Rechte vorbehalten</div>
        <ImageNote />
      </footer>
    </>
  );
}
