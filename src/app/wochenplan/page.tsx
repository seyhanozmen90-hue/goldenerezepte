import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import NavBar from "@/components/NavBar";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import ImageNote from "@/components/ImageNote";
import { cardTimeLabel, totalMinutes } from "@/lib/times";
import { profileOf, type RelatedInput } from "@/lib/related";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Wochenplan: 7 Abendessen für die Woche – GoldeneRezepte",
  description: "Jede Woche neu: sieben herzhafte Abendessen aus meiner Rezeptsammlung mit Gesamtzeit und direktem Link zum Rezept.",
  alternates: { canonical: "https://goldene-rezepte.com/wochenplan" },
};

const DAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const WAIT_RE = /über nacht|\d+\s*(?:[-–]\s*\d+\s*)?(?:stunden|std\.?)|gefrier|einfrier|marinier|gehen lassen|aufgehen/i;

// Kalenderwoche nach ISO 8601, als stabiler Startwert für die Auswahl.
function isoWeek(date: Date): { year: number; week: number; monday: Date } {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  const monday = new Date(d);
  monday.setUTCDate(d.getUTCDate() - day + 1);
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return { year: d.getUTCFullYear(), week, monday };
}

// Kleiner deterministischer Zufallsgenerator, damit der Plan innerhalb einer Woche gleich bleibt.
function mulberry32(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default async function WochenplanPage() {
  const rows = await prisma.recipe.findMany({
    where: { published: true, category: { in: ["Hauptgerichte", "Suppen"] } },
    select: { id: true, slug: true, title: true, description: true, category: true, ingredients: true, steps: true, prepTime: true, cookTime: true, imageUrl: true, servings: true, tips: true, bakeTime: true, chillTime: true, restTime: true, proofTime: true, marinateTime: true, freezeTime: true, totalTimeMinutes: true, timeNote: true, timesReviewed: true, timesEstimated: true, servingsUnit: true, },
  });
  const { year, week, monday } = isoWeek(new Date());

  // Nur herzhafte Gerichte mit überschaubarem Aufwand und ohne lange Wartezeit.
  const candidates = rows.filter((r) => {
    const total = totalMinutes(r);
    return total > 0 && total <= 75 && !r.timeNote?.trim() && !WAIT_RE.test(r.steps) && !WAIT_RE.test(r.tips ?? "") && !profileOf(r as unknown as RelatedInput).sweet;
  });

  const rand = mulberry32(year * 100 + week);
  const shuffled = [...candidates].sort(() => rand() - 0.5);
  // Möglichst unterschiedliche Gerichtstypen (nicht sieben Suppen).
  const picked: typeof candidates = [];
  const usedTypes = new Map<string, number>();
  for (const r of shuffled) {
    if (picked.length === 7) break;
    const type = profileOf(r as unknown as RelatedInput).type ?? "sonst";
    if ((usedTypes.get(type) ?? 0) >= 2) continue;
    usedTypes.set(type, (usedTypes.get(type) ?? 0) + 1);
    picked.push(r);
  }

  const fmt = (d: Date) => d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
  const fmtFull = (d: Date) => d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
  const sunday = new Date(monday); sunday.setUTCDate(monday.getUTCDate() + 6);

  return (
    <>
      <NavBar />
      <div className="container section" style={{ maxWidth: "980px" }}>
        <h1 className="section-title">Wochenplan</h1>
        <p className="section-subtitle">
          Kalenderwoche {week} ({fmt(monday)}–{fmtFull(sunday)}): sieben Abendessen aus meiner Sammlung. Der Plan wechselt jede Woche.
        </p>

        <ol className="week-plan">
          {picked.map((r, i) => (
            <li key={r.id}>
              <div className="week-day">{DAYS[i]}</div>
              <Link href={`/rezepte/${r.slug}`} className="week-card">
                <div className="week-img">
                  {r.imageUrl ? <Image src={r.imageUrl} alt={r.title} fill sizes="160px" style={{ objectFit: "cover" }} loading="lazy" /> : <span>🍽️</span>}
                </div>
                <div className="week-body">
                  <div className="recipe-card-category">{r.category}</div>
                  <div className="recipe-card-title">{r.title}</div>
                  <div className="recipe-meta">
                    <span>⏱ {cardTimeLabel(r)}</span>
                    {r.servings > 0 && <span>🍽 {r.servings} {r.servingsUnit === "Stück" ? "Stück" : "Portionen"}</span>}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ol>

        <p style={{ fontFamily: "system-ui, sans-serif", color: "var(--muted)", fontSize: "0.9rem", marginTop: "1.5rem", lineHeight: 1.7 }}>
          Die Vorschläge sind herzhafte Hauptgerichte und Suppen, die ohne lange Wartezeit auskommen. Angezeigt wird die Gesamtzeit: Vorbereitung, Garen und, falls nötig, kurze Ruhe- oder Abkühlzeiten. Zeiten mit „ca.“ sind Richtwerte, die ich nach den Rezeptschritten geschätzt habe. Rezepte mit langem Marinieren, Gehen, Kühlen oder Einfrieren schlage ich hier nicht vor.
          Mehr Auswahl findest du unter <Link href="/rezepte" style={{ color: "var(--gold)" }}>Alle Rezepte</Link>.
        </p>
      </div>

      <footer>
        <div className="footer-grid">
          <div>
            <div className="footer-logo">GoldeneRezepte</div>
            <p className="footer-desc">Schnell, einfach und lecker – Rezepte für jeden Tag.</p>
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
        <div className="footer-bottom">© {new Date().getFullYear()} GoldeneRezepte</div>
        <ImageNote />
      </footer>
    </>
  );
}
