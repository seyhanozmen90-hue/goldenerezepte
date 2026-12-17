// Auswahl-Logik für die Startseite. Keine erfundenen Zahlen: "beliebt" = echte Aufrufe aus der Datenbank.

export type HomeRecipe = {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  prepTime: number;
  cookTime: number;
  imageUrl: string | null;
  views: number;
  steps: string;
};

// Rezepte mit langer Wartezeit (kühlen, gehen lassen, über Nacht) sind keine "schnellen" Rezepte, auch wenn die Aktivzeit kurz ist.
const WAIT_RE = /über nacht|\d+\s*(?:[-–]\s*\d+\s*)?(?:stunden|std\.?)|gefrier|einfrier|marinier|gehen lassen|aufgehen/i;

export function isQuick(r: HomeRecipe): boolean {
  const total = r.prepTime + r.cookTime;
  return total > 0 && total <= 30 && !WAIT_RE.test(r.steps);
}

type Season = { key: string; label: string; months: number[]; re: RegExp };

const SEASONS: Season[] = [
  { key: "winter", label: "Winter", months: [11, 12, 1, 2], re: /weihnacht|advent|plätzchen|lebkuchen|stollen|bratapfel|nougat|zimt|eintopf|grünkohl|rosenkohl|kohl|gulasch|auflauf|kartoffelsuppe|suppe|schmor/i },
  { key: "fruehling", label: "Frühling", months: [3, 4, 5], re: /ostern|spargel|rhabarber|bärlauch|frühling|kräuter|radieschen|erdbeer|quark|salat/i },
  { key: "sommer", label: "Sommer", months: [6, 7, 8], re: /erdbeer|himbeer|heidelbeer|kirsch|beeren|eis|ohne backen|salat|kalt|grill|wassermelone|zitrone|pfirsich|aprikose|tiramisu/i },
  { key: "herbst", label: "Herbst", months: [9, 10], re: /kürbis|apfel|zwetschge|pflaume|birne|pilz|nuss|zwiebelkuchen|kohl|eintopf|suppe|kartoffel|auflauf/i },
];

export function currentSeason(date = new Date()): Season {
  const m = date.getMonth() + 1;
  return SEASONS.find((s) => s.months.includes(m)) ?? SEASONS[0];
}

export function seasonalPicks(recipes: HomeRecipe[], date = new Date(), limit = 4): { label: string; items: HomeRecipe[] } | null {
  const s = currentSeason(date);
  // Titelgenauigkeit statt Beschreibung: weniger Zufallstreffer.
  const hits = recipes.filter((r) => s.re.test(r.title));
  if (hits.length < 3) return null;
  // Stabile, wechselnde Auswahl pro Kalenderwoche statt immer derselben vier Rezepte.
  const week = Math.floor(date.getTime() / (7 * 24 * 3600 * 1000));
  const start = week % hits.length;
  const items: HomeRecipe[] = [];
  for (let i = 0; i < hits.length && items.length < limit; i++) items.push(hits[(start + i) % hits.length]);
  return { label: s.label, items };
}
