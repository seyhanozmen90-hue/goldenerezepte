import type { Metadata } from "next";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import ImageNote from "@/components/ImageNote";

export const metadata: Metadata = {
  title: "Küchenwissen: Backen und Kochen Grundlagen – GoldeneRezepte",
  description: "Backpulver oder Natron, Hefe umrechnen, Mehltypen, Umluft, Maße und Hackfleisch richtig durchgaren: kurz und verständlich erklärt.",
  alternates: { canonical: "https://goldene-rezepte.com/kuechenwissen" },
};

type Item = { id: string; title: string; body: string[]; list?: string[]; rezepte?: { label: string; href: string }[] };

const ITEMS: Item[] = [
  {
    id: "backpulver-natron",
    title: "Backpulver oder Natron?",
    body: [
      "Backpulver ist eine fertige Mischung aus Natron, einem Säuerungsmittel und Stärke. Es lockert den Teig, sobald es feucht und warm wird, und funktioniert deshalb mit fast jedem Teig.",
      "Natron allein braucht eine saure Zutat, damit es treibt, zum Beispiel Buttermilch, Joghurt, Zitronensaft, Honig oder Kakao. Ohne Säure bleibt ein seifiger Geschmack zurück.",
      "Als Faustregel reicht ein Päckchen Backpulver (etwa 15 g) für ungefähr 500 g Mehl. Den Teig nach dem Anrühren nicht lange stehen lassen, sondern zügig backen.",
    ],
  },
  {
    id: "hefe-umrechnen",
    title: "Frische Hefe und Trockenhefe umrechnen",
    body: [
      "Ein Würfel frische Hefe (42 g) ersetzt ein Päckchen Trockenhefe (7 g). Beides ist üblicherweise für etwa 500 g Mehl gedacht.",
      "Frische Hefe wird in lauwarmer Flüssigkeit mit etwas Zucker angerührt. Trockenhefe kann direkt unter das Mehl gemischt werden. Die Flüssigkeit sollte nur lauwarm sein, zu heiße Milch schädigt die Hefe.",
    ],
  },
  {
    id: "mehltypen",
    title: "Mehltypen im Überblick",
    body: ["Die Typenzahl gibt den Mineralstoffgehalt an: Je höher die Zahl, desto dunkler und kräftiger ist das Mehl."],
    list: [
      "Type 405: Standard für Kuchen, Kekse, Rührteig und Soßen.",
      "Type 550: gut für Hefeteig, Brötchen und Pizza, weil es mehr Klebereiweiß enthält.",
      "Type 1050 und höher: für dunkle Brote und herzhafte Backwaren.",
    ],
  },
  {
    id: "umluft",
    title: "Ober-/Unterhitze oder Umluft?",
    body: [
      "Bei Umluft verteilt ein Gebläse die Wärme. Die Temperatur kann deshalb meist etwa 20 °C niedriger eingestellt werden als bei Ober-/Unterhitze. Wenn ein Rezept 180 °C Ober-/Unterhitze angibt, entspricht das ungefähr 160 °C Umluft.",
      "Jeder Backofen heizt etwas anders. Beim ersten Backen eines Rezepts lohnt es sich, zum Ende der angegebenen Zeit nachzusehen.",
    ],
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
      "Hackfleisch möglichst am Tag des Kaufs verarbeiten und im Kühlschrank aufbewahren. Reste schnell abkühlen lassen und innerhalb von zwei bis drei Tagen aufbrauchen.",
    ],
  },
];

export default function KuechenwissenPage() {
  return (
    <>
      <NavBar />
      <div className="container section" style={{ maxWidth: "820px" }}>
        <h1 className="section-title">Küchenwissen</h1>
        <p className="section-subtitle">Grundlagen für Backen und Kochen, kurz erklärt. Die Zahlen sind Richtwerte aus der Praxis.</p>

        <nav aria-label="Inhalt" className="wissen-toc">
          {ITEMS.map((i) => <a key={i.id} href={`#${i.id}`}>{i.title}</a>)}
        </nav>

        {ITEMS.map((i) => (
          <article key={i.id} id={i.id} className="wissen-item">
            <h2 className="recipe-section-title">{i.title}</h2>
            {i.body.map((p, k) => <p key={k} className="recipe-description">{p}</p>)}
            {i.list && <ul className="ingredients-list">{i.list.map((l, k) => <li key={k}>{l}</li>)}</ul>}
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
