// Ähnliche Rezepte: nicht nur nach Kategorie, sondern nach süß/herzhaft, Rezepttyp, Hauptzutaten und Titelwörtern.

export type RelatedInput = {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: string;
  ingredients: string; // JSON string array
  prepTime: number;
  cookTime: number;
  imageUrl: string | null;
};

const SWEET_TITLE =
  /kuchen|torte|keks|plätzchen|kipferl|cookie|dessert|pudding|creme|crème|tiramisu|eis\b|eiscreme|mousse|muffin|brownie|praline|trüffel|biskuit|schoko|waffel|schnitte|mützchen|cheesecake|käsekuchen|makrone|zimtstern|strudel|baiser|parfait|kompott|marmelade|konfitüre|milchreis|grießbrei|pfannkuchen|crêpe|donut|berliner|zimtschnecke|muffin|krapfen|lebkuchen|stollen|fudge|bonbon|karamell|bratapfel|bratäpfel/i;
const SAVORY_STRONG =
  /hackfleisch|hack\b|schinken|speck|wurst|fleisch|schnitzel|thunfisch|lachs|zwiebel|knoblauch|brühe|gulasch|hähnchen|hühner|rind|schwein|pilz|champignon|käse\b|kartoffel|nudel|spaghetti|reis\b|gemüse|salat|suppe|eintopf|auflauf/i;

// Rezepttyp: Rezepte desselben Typs passen besser zusammen als nur dieselbe Kategorie.
const TYPES: [string, RegExp][] = [
  ["plaetzchen", /keks|plätzchen|kipferl|cookie|mützchen|makrone|zimtstern|spritzgebäck|konfekt|praline|trüffel|lebkuchen|gebäck|taler|kringel/i],
  ["kuchen", /kuchen|torte|schnitte|blechkuchen|biskuit|rolle|strudel|gugelhupf|kastenkuchen|cheesecake/i],
  ["muffin", /muffin|küchlein|cupcake|törtchen/i],
  ["creme", /tiramisu|creme|crème|pudding|mousse|parfait|schichtdessert|dessert im glas|panna cotta|grütze|quarkspeise/i],
  ["eis", /\beis\b|eiscreme|sorbet|eis-/i],
  ["brot", /brot|brötchen|schrippe|zopf|hefe|fladen|baguette|focaccia|laugen/i],
  ["pizza-herzhaft-gebaeck", /pizza|börek|quiche|flammkuchen|blätterteig|empanada|calzone|tasche|taschen|knödel|krapfen|piroggen|pirogi/i],
  ["suppe", /suppe|eintopf|brühe|soljanka|bauerntopf|chili|curry-suppe/i],
  ["auflauf", /auflauf|gratin|lasagne|überbacken|ofengericht/i],
  ["pasta", /nudel|pasta|spaghetti|tortellini|penne|gnocchi|spätzle/i],
  ["salat", /salat/i],
  ["fleisch", /schnitzel|braten|rouladen|gulasch|frikadellen|hackbraten|rippchen|hähnchen|hühner|steak|geschnetzeltes|bulette|köfte|kotelett/i],
  ["pfanne", /pfanne|bratkartoffel|rösti|puffer|reibekuchen/i],
  ["fingerfood", /häppchen|snack|fingerfood|dip|brötchen|sticks|stangen/i],
];

const STAPLES = new Set([
  "mehl", "zucker", "salz", "pfeffer", "butter", "wasser", "öl", "ei", "eier", "milch", "prise", "etwas", "nach", "geschmack", "bio", "große", "großer", "kleine", "kleiner",
  "teelöffel", "esslöffel", "gramm", "stück", "packung", "päckchen", "dose", "tasse", "becher", "zum", "für", "den", "die", "das", "der", "dem", "und", "oder", "mit", "ohne",
  "frisch", "frische", "frischer", "gehackt", "gehackte", "gerieben", "geriebene", "gemahlene", "weich", "weiche", "kalt", "kalte", "warm", "warme", "optional", "variante", "zum",
  "verzieren", "servieren", "bestreuen", "garnieren", "backpulver", "vanillezucker", "puderzucker", "speisestärke", "natron", "hefe", "trockenhefe", "weizenmehl",
]);

function words(text: string): string[] {
  return text.toLowerCase().replace(/[^a-zäöüß\s-]/g, " ").split(/[\s-]+/).filter((w) => w.length > 3);
}

function stem(w: string): string {
  return w.replace(/(chen|lein|en|er|e|n|s)$/, "");
}

const TITLE_STOP = new Set([
  "mit", "und", "ohne", "aus", "dem", "der", "die", "das", "den", "vom", "von", "wie", "für", "nur", "ein", "eine", "einfach", "schnell", "saftig", "saftige", "saftiger",
  "cremig", "cremige", "cremiger", "knusprig", "knusprige", "knuspriger", "klassisch", "klassischer", "klassische", "herzhaft", "herzhafte", "deftig", "deftiger", "deftige",
  "zarte", "zarter", "backofen", "ofen", "backen", "selber", "machen", "minuten", "zutaten", "lecker", "leckere", "nach", "omas", "oma", "familienrezept",
]);

function parseIngredients(json: string): string[] {
  try { return (JSON.parse(json) as string[]).filter((l) => /^\s*[\d½¼¾⅓]/.test(l) || !/:$/.test(l)); } catch { return []; }
}

export type RecipeProfile = {
  sweet: boolean;
  type: string | null;
  titleWords: Set<string>;
  mainIngredients: Set<string>;
};

export function profileOf(r: RelatedInput): RecipeProfile {
  const ing = parseIngredients(r.ingredients);
  const ingText = ing.join(" ");
  const savoryCategory = ["Hauptgerichte", "Suppen", "Salate", "Vorspeisen"].includes(r.category);
  let sweet: boolean;
  if (savoryCategory) {
    // In herzhaften Kategorien nur eindeutig süße Gerichte (Milchreis, Pfannkuchen, Dessert ...) als süß werten.
    sweet = /milchreis|grießbrei|pfannkuchen|dessert|pudding|crêpe|kaiserschmarrn|germknödel|apfelstrudel|eis\b/i.test(r.title) && !SAVORY_STRONG.test(r.title);
  } else if (r.category === "Desserts") {
    sweet = true;
  } else {
    // Backen: herzhaft, wenn Titel oder Zutaten klar herzhaft sind (z. B. Hackfleisch-Pizzarolle, Schinken-Käse-Häppchen).
    const savoryIngredients = /hackfleisch|schinken|speck|wurst|thunfisch|zwiebel|knoblauch/i.test(ingText);
    sweet = SWEET_TITLE.test(r.title) || !(SAVORY_STRONG.test(r.title) || savoryIngredients);
  }

  let type: string | null = null;
  for (const [name, re] of TYPES) {
    if (re.test(r.title)) { type = name; break; }
  }
  const titleWords = new Set(words(r.title).filter((w) => !TITLE_STOP.has(w)).map(stem));
  const mainIngredients = new Set<string>();
  for (const line of ing) {
    for (const w of words(line.replace(/\([^)]*\)/g, " "))) {
      if (STAPLES.has(w)) continue;
      mainIngredients.add(stem(w));
    }
  }
  return { sweet, type, titleWords, mainIngredients };
}

export function findRelated(current: RelatedInput, pool: RelatedInput[], limit = 6): RelatedInput[] {
  const me = profileOf(current);
  const scored = pool
    .filter((r) => r.id !== current.id)
    .map((r) => {
      const p = profileOf(r);
      // Hartes Kriterium: süß und herzhaft nie mischen.
      if (p.sweet !== me.sweet) return { r, score: -1 };
      let score = 0;
      if (me.type && p.type === me.type) score += 6;
      score += [...me.titleWords].filter((w) => p.titleWords.has(w)).length * 3;
      const shared = [...me.mainIngredients].filter((w) => p.mainIngredients.has(w)).length;
      score += Math.min(shared, 5) * 1.2;
      if (r.category === current.category) score += 2;
      return { r, score };
    })
    .filter((x) => x.score >= 0)
    .sort((a, b) => b.score - a.score || Math.abs(a.r.id - current.id) - Math.abs(b.r.id - current.id));
  return scored.slice(0, limit).map((x) => x.r);
}
