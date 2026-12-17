import type { Metadata } from "next";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import ImageNote from "@/components/ImageNote";
import BlogCard from "@/components/BlogCard";
import { getCategoriesWithCounts, getPublishedPosts } from "@/lib/blog";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Küchenwissen: Backen und Kochen Grundlagen – GoldeneRezepte",
  description: "Backpulver oder Natron, Hefe umrechnen, Mehltypen, Umluft, Maße und Hackfleisch richtig durchgaren: kurz und verständlich erklärt.",
  alternates: { canonical: "https://goldene-rezepte.com/kuechenwissen" },
};

type Item = { id: string; title: string; body: string[]; list?: string[]; sources?: { label: string; href: string }[] };

const ITEMS: Item[] = [
  {
    id: "backpulver-natron",
    title: "Backpulver oder Natron?",
    body: [
      "Backpulver ist eine fertige Mischung aus Natron, einem Säuerungsmittel und Stärke. Es lockert den Teig, sobald es feucht und warm wird, und funktioniert deshalb mit fast jedem Teig.",
      "Natron allein braucht eine saure Zutat, damit es treibt, zum Beispiel Buttermilch, Joghurt, Zitronensaft, Honig oder Kakao. Ohne Säure bleibt ein seifiger Geschmack zurück.",
      "Als Faustregel reicht ein Päckchen Backpulver (je nach Marke etwa 15 bis 17 g) für etwa 500 g Mehl. Bei einem Päckchen gilt die Angabe auf der Packung. Den Teig nach dem Anrühren nicht lange stehen lassen, sondern zügig backen.",
    ],
    sources: [
      { label: "Utopia: Natron vs. Backpulver", href: "https://utopia.de/ratgeber/natron-vs-backpulver-das-ist-der-unterschied/" },
      { label: "REWE: Dr. Oetker Original Backin (Angabe „für 500 g Mehl“)", href: "https://www.rewe.de/shop/p/dr-oetker-original-backin-49g-3-beutel/182150" },
    ],
  },
  {
    id: "hefe-umrechnen",
    title: "Frische Hefe und Trockenhefe umrechnen",
    body: [
      "7 g Trockenhefe entsprechen in der Regel etwa 21 g frischer Hefe. Ein ganzer Würfel frische Hefe (42 g) entspricht ungefähr 14 g Trockenhefe. Beachte auch die Dosierungshinweise auf der jeweiligen Verpackung.",
      "Zur Orientierung: Laut Dr. Oetker reicht ein Würfel frische Hefe (42 g) für einen Teig aus höchstens 1 kg Mehl, ein Päckchen Trockenhefe (7 g) für höchstens 500 g Mehl.",
      "Frische Hefe wird in lauwarmer Flüssigkeit mit etwas Zucker angerührt. Trockenhefe kann direkt unter das Mehl gemischt werden. Die Flüssigkeit sollte nur lauwarm sein, zu heiße Milch schädigt die Hefe.",
    ],
    sources: [{ label: "Dr. Oetker: Hefeteig – so geht er perfekt auf", href: "https://www.oetker.de/inspiration/tipps-tricks/t/hefeteig-so-geht-er-perfekt-auf" }],
  },
  {
    id: "mehltypen",
    title: "Mehltypen im Überblick",
    body: ["Die Typenzahl gibt den Mineralstoffgehalt an: Type 405 bedeutet zum Beispiel etwa 405 mg Mineralstoffe pro 100 g Mehl. Je höher die Zahl, desto dunkler und kräftiger ist das Mehl."],
    sources: [{ label: "Ökotest: Mehl-Typen", href: "https://www.oekotest.de/essen-trinken/Mehl-Typen-Was-bedeuten-die-Zahlen-auf-dem-Mehl_11593_1.html" }],
    list: [
      "Type 405: Standard für Kuchen, Kekse, Rührteig und Soßen.",
      "Type 550: wird häufig für Hefeteig, Brötchen, Baguette und Pizza empfohlen. Die Empfehlungen sind hier nicht einheitlich, viele Rezepte gelingen auch mit Type 405.",
      "Type 1050 und höher: für dunkle Brote und herzhafte Backwaren.",
    ],
  },
  {
    id: "umluft",
    title: "Ober-/Unterhitze oder Umluft?",
    body: [
      "Bei Umluft verteilt ein Gebläse die Wärme. Die Temperatur kann deshalb meist etwa 20 °C niedriger eingestellt werden als bei Ober-/Unterhitze. Wenn ein Rezept 200 °C Ober-/Unterhitze angibt, entspricht das ungefähr 180 °C Umluft. Manche Quellen nennen 20 bis 30 °C weniger.",
      "Jeder Backofen heizt etwas anders. Beim ersten Backen eines Rezepts lohnt es sich, zum Ende der angegebenen Zeit nachzusehen und die Hinweise der Bedienungsanleitung zu beachten.",
    ],
    sources: [{ label: "Bosch: Backofen-Heizmodi", href: "https://www.bosch-home.com/ch/de/blog/backofen-heizmodi" }],
  },
  {
    id: "masse",
    title: "Maße und Umrechnungen",
    body: ["Diese Werte sind Richtwerte. Bei Mehl hängt das Gewicht stark davon ab, wie fest es eingefüllt wird."],
    list: [
      "1 Teelöffel (TL) ≈ 5 ml",
      "1 Esslöffel (EL) ≈ 15 ml",
      "1 Tasse (Cup) ≈ 240 ml",
      "1 Tasse Mehl ≈ 120 g",
      "1 Tasse Zucker ≈ 200 g",
      "1 Tasse Butter ≈ 225 g",
    ],
  },
  {
    id: "eier",
    title: "Eiergrößen",
    body: [
      "Rezepte gehen meist von Eiern der Größe M aus. Ein Ei dieser Größe wiegt mit Schale etwa 53 bis 63 g. Bei sehr großen Eiern kann der Teig zu flüssig werden, bei kleinen zu fest.",
    ],
  },
  {
    id: "sahne",
    title: "Sahne steif schlagen",
    body: [
      "Schlagsahne hat mindestens 30 % Fett und lässt sich am besten steif schlagen, wenn sie gut gekühlt ist. Auch die Schüssel kann vorher kurz in den Kühlschrank. Sahnesteif oder Vanillezucker helfen, dass die Sahne länger Form hält.",
    ],
  },
  {
    id: "hackfleisch",
    title: "Hackfleisch sicher durchgaren",
    body: [
      "Hackfleisch ist empfindlicher als ein ganzes Stück Fleisch, weil sich Keime beim Zerkleinern im ganzen Fleisch verteilen. Deshalb sollte es gut durchgegart werden: Das Bundesinstitut für Risikobewertung empfiehlt eine Kerntemperatur von mindestens 70 °C für mindestens zwei Minuten.",
      "Hackfleisch möglichst am Tag des Kaufs verarbeiten und im Kühlschrank aufbewahren. Reste schnell abkühlen lassen, gekühlt aufbewahren und beim Wiedererhitzen ebenfalls gut durcherhitzen.",
    ],
    sources: [{ label: "BfR: Verbrauchertipps – Schutz vor Lebensmittelinfektionen im Privathaushalt", href: "https://www.bfr.bund.de/cm/350/verbrauchertipps_schutz_vor_lebensmittelinfektionen_im_privathaushalt.pdf" }],
  },
];

export default async function KuechenwissenPage() {
  // Blog-Tabellen können vor der Migration noch fehlen: dann einfach nur die Grundlagen zeigen.
  const posts = await getPublishedPosts().catch(() => []);
  const cats = await getCategoriesWithCounts().catch(() => []);
  return (
    <>
      <NavBar />
      <div className="container section" style={{ maxWidth: "820px" }}>
        <h1 className="section-title">Küchenwissen</h1>
        <p className="section-subtitle">Grundlagen und Hintergründe für Backen und Kochen.</p>

        {cats.length > 0 && (
          <div className="blog-cats">
            {cats.map((c) => <Link key={c.id} href={`/kuechenwissen/kategorie/${c.slug}`} className="cat-btn">{c.name} ({c.count})</Link>)}
          </div>
        )}
        {posts.length > 0 && <div className="blog-grid">{posts.map((p) => <BlogCard key={p.id} post={p} />)}</div>}

        <h2 className="section-title" style={{ marginTop: posts.length ? "3rem" : "1.5rem" }}>Grundlagen kurz erklärt</h2>
        <p className="section-subtitle">Die Zahlen sind Richtwerte aus der Praxis, die Quellen stehen jeweils darunter.</p>

        <div role="navigation" aria-label="Inhalt" className="wissen-toc">
          {ITEMS.map((i) => <a key={i.id} href={`#${i.id}`}>{i.title}</a>)}
        </div>

        {ITEMS.map((i) => (
          <article key={i.id} id={i.id} className="wissen-item">
            <h2 className="recipe-section-title">{i.title}</h2>
            {i.body.map((p, k) => <p key={k} className="recipe-description">{p}</p>)}
            {i.list && <ul className="ingredients-list">{i.list.map((l, k) => <li key={k}>{l}</li>)}</ul>}
            {i.sources && (
              <p className="wissen-sources">Quellen: {i.sources.map((s, k) => (<span key={k}>{k > 0 && " · "}<a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></span>))}</p>
            )}
          </article>
        ))}

        <p className="recipe-description" style={{ marginTop: "2.5rem" }}>
          Alle Rezepte findest du unter <Link href="/rezepte" style={{ color: "var(--gold)" }}>Alle Rezepte</Link>.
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
