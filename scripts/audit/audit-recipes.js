// Read-only audit of all recipes. Writes scripts/audit/audit-report.md and audit-report.json.
// Run: node --env-file=.env scripts/audit/audit-recipes.js
const { PrismaClient } = require("@prisma/client");
const fs = require("fs");
const path = require("path");
const p = new PrismaClient();

const STOP = new Set(["mit", "und", "ohne", "aus", "dem", "der", "die", "das", "den", "vom", "von", "wie", "für", "nur", "ein", "eine",
  "einfach", "schnell", "saftig", "saftige", "cremig", "cremige", "knusprig", "knusprige", "klassisch", "klassischer", "nach", "auf", "im", "in", "zum", "zur",
  "oma", "omas", "rezept", "selber", "machen", "minuten", "zutaten", "lecker", "leckere", "herzhaft", "herzhafte", "deftig", "deftige", "zarte", "zarter"]);

const stem = (w) => w.toLowerCase().replace(/[^a-zäöüß]/g, "").replace(/(chen|lein|en|er|e|n|s)$/, "");
const words = (t) => (t || "").toLowerCase().replace(/[^a-zäöüß\s-]/g, " ").split(/[\s-]+/).filter((w) => w.length > 3 && !STOP.has(w));

const SWEET_TITLE = /kuchen|torte|keks|plätzchen|cookie|dessert|pudding|creme|crème|tiramisu|eis|mousse|muffin|brownie|praline|kipferl|biskuit|schoko|apfel.*strudel|waffel|pfannkuchen|schnitte|kekse|mützchen|cheesecake|käsekuchen/i;
const SAVORY_ING = /hackfleisch|fleisch|schnitzel|zwiebel|knoblauch|brühe|wurst|schinken|speck|bratwurst/i;
const DESSERT_STEPS = /backofen|backen|rühren/i;

function parse(v, d) { try { return v ? JSON.parse(v) : d; } catch { return d; } }

// Time words found in steps/tips that are NOT reflected in prep+cook.
function timeMentions(text) {
  const out = [];
  const re = /(\d+(?:[.,]\d+)?)(?:\s*[-–bis]+\s*(\d+(?:[.,]\d+)?))?\s*(Stunden|Std\.?|Minuten|Min\.?|Tage|Tagen)/gi;
  let m;
  while ((m = re.exec(text))) {
    const a = parseFloat(m[1].replace(",", "."));
    const b = m[2] ? parseFloat(m[2].replace(",", ".")) : a;
    const unit = /^(Std|Stunde)/i.test(m[3]) ? 60 : /^Tag/i.test(m[3]) ? 1440 : 1;
    out.push({ text: m[0], min: a * unit, max: b * unit, ctx: text.slice(Math.max(0, m.index - 40), m.index + m[0].length + 25).replace(/\s+/g, " ") });
  }
  return out;
}

const WAIT_CTX = /(kühl|kuehl|gefrier|einfrier|froren|ruhen|ruhe|gehen|aufgehen|marinier|ziehen|durchziehen|über nacht|fest werden|abkühlen|auskühlen|quellen|einweichen)/i;

(async () => {
  const recipes = await p.recipe.findMany({ orderBy: { id: "asc" } });
  const issues = [];
  const add = (r, severity, type, msg) => issues.push({ id: r.id, slug: r.slug, title: r.title, severity, type, msg });

  for (const r of recipes) {
    const ing = parse(r.ingredients, []);
    const steps = parse(r.steps, []);
    const tips = parse(r.tips, []);
    const faq = parse(r.faq, []);
    const story = r.story || "";
    const titleW = new Set(words(r.title).map(stem));
    const descW = new Set(words(r.description).map(stem));
    const storyW = new Set(words(story).map(stem));
    const ingText = ing.join(" ").toLowerCase();
    const stepText = steps.join(" ");

    // 1) title vs description / story consistency: key title words missing in description AND story
    const key = [...titleW].filter((w) => w.length > 4);
    const hitDesc = key.filter((w) => descW.has(w) || [...descW].some((d) => d.includes(w) || w.includes(d)));
    if (key.length >= 2 && hitDesc.length === 0) {
      add(r, "high", "title-description-mismatch", `Titel-Schlüsselwörter [${key.join(", ")}] kommen in der Beschreibung nicht vor: "${r.description.slice(0, 120)}"`);
    }
    const hitStory = key.filter((w) => [...storyW].some((d) => d.includes(w) || w.includes(d)));
    if (story && key.length >= 2 && hitStory.length === 0) {
      add(r, "high", "title-story-mismatch", `Titel-Schlüsselwörter [${key.join(", ")}] kommen im Wissenswertes-Text nicht vor.`);
    }
    // description mentions a dish that the title doesn't
    const descDishes = (r.description.match(/\b(Cannoli|Tiramisu|Cheesecake|Käsekuchen|Lasagne|Brownie|Pizza|Burger|Quiche|Strudel|Eintopf|Auflauf|Torte)\b/gi) || []).map((x) => x.toLowerCase());
    for (const d of new Set(descDishes)) {
      if (!r.title.toLowerCase().includes(d) && !ingText.includes(d) && !stepText.toLowerCase().includes(d)) {
        add(r, "medium", "description-foreign-dish", `Beschreibung nennt "${d}", das weder im Titel noch in Zutaten/Schritten vorkommt.`);
      }
    }

    // 2) category vs content
    const sweet = SWEET_TITLE.test(r.title);
    if (sweet && ["Hauptgerichte", "Suppen", "Salate", "Vorspeisen"].includes(r.category)) add(r, "medium", "category-suspect", `Titel wirkt süß, Kategorie ist ${r.category}.`);
    if (!sweet && ["Desserts", "Backen"].includes(r.category) && SAVORY_ING.test(ingText) && !/(torte|kuchen|keks|gebäck|brot|brötchen)/i.test(r.title)) {
      add(r, "low", "category-suspect", `Zutaten wirken herzhaft, Kategorie ist ${r.category}.`);
    }

    // 3) ingredients vs steps (conservative: common ingredients named in steps but not in ingredient list)
    const COMMON = ["Mehl", "Zucker", "Butter", "Ei", "Eier", "Milch", "Sahne", "Salz", "Pfeffer", "Zwiebel", "Knoblauch", "Käse", "Backpulver", "Vanillezucker", "Puderzucker", "Hefe", "Öl", "Wasser", "Zitrone", "Schmand", "Quark", "Mascarpone", "Frischkäse", "Speisestärke", "Honig", "Senf", "Tomatenmark", "Brühe", "Paprika", "Petersilie", "Schokolade", "Kakao", "Gelatine", "Nüsse", "Mandeln"];
    for (const c of COMMON) {
      const re = new RegExp(`\\b${c}\\b`, "i");
      if (re.test(stepText) && !re.test(ing.join(" ")) && !(c === "Wasser") && !(c === "Salz") && !(c === "Pfeffer")) {
        // allow compounds in ingredients (e.g. "Eigelb" for Ei)
        const ingLoose = ing.join(" ").toLowerCase();
        if (!ingLoose.includes(c.toLowerCase().slice(0, Math.max(3, c.length - 1)))) add(r, "medium", "step-ingredient-missing", `Schritte erwähnen "${c}", Zutatenliste nicht.`);
      }
    }

    // 4) times
    const total = (r.prepTime || 0) + (r.cookTime || 0);
    const stepTimes = timeMentions(stepText);
    const waits = stepTimes.filter((t) => WAIT_CTX.test(t.ctx));
    const waitSum = waits.reduce((s, t) => s + Math.max(t.min, t.max), 0);
    if (waits.length) {
      const longest = Math.max(...waits.map((t) => t.max));
      if (longest >= 30 && total < longest) add(r, "high", "time-wait-not-in-total", `Wartezeit im Text (${waits.map((t) => t.text).join(", ")}) ist länger als die Gesamtzeit (${total} Min.).`);
      else if (waitSum >= 30 && total < waitSum) add(r, "medium", "time-wait-not-in-total", `Wartezeiten im Text (${waits.map((t) => t.text).join(", ")}) ≈ ${waitSum} Min., Gesamtzeit ${total} Min.`);
    }
    if (/über nacht|uebernacht|nacht/i.test(stepText + " " + tips.join(" "))) add(r, "medium", "time-overnight", "Text erwähnt 'über Nacht'; Gesamtzeit enthält das nicht.");
    // contradicting freezing/chilling times between steps and tips
    const freezeSteps = timeMentions(steps.filter((s) => /gefrier|einfrier|froren|tiefkühl/i.test(s)).join(" "));
    const freezeTips = timeMentions(tips.filter((s) => /gefrier|einfrier|froren|tiefkühl/i.test(s)).join(" "));
    if (freezeSteps.length && freezeTips.length) {
      const a = Math.max(...freezeSteps.map((t) => t.max)), b = Math.max(...freezeTips.map((t) => t.max));
      if (a !== b) add(r, "high", "freeze-time-contradiction", `Gefrierzeit in Schritten (${freezeSteps.map((t) => t.text).join(", ")}) ≠ Tipps (${freezeTips.map((t) => t.text).join(", ")}). Manuell prüfen.`);
    }
    if (r.prepTime === 0 && r.cookTime === 0) add(r, "low", "time-zero", "Vorbereitungs- und Garzeit sind 0.");
    if (r.cookTime === 0 && /backofen|backen|köcheln|braten|kochen/i.test(stepText)) add(r, "medium", "cooktime-zero", "Garzeit 0, aber Schritte enthalten Backen/Kochen/Braten.");
    if (r.servings === 0) add(r, "low", "servings-zero", "Portionen = 0.");

    // 5) completeness
    if (!r.imageUrl) add(r, "high", "no-image", "Kein Bild.");
    if (story.split(/\s+/).filter(Boolean).length < 100) add(r, "medium", "story-short", `Wissenswertes nur ${story.split(/\s+/).filter(Boolean).length} Wörter.`);
    if (tips.length < 4) add(r, "low", "tips-few", `Nur ${tips.length} Tipps.`);
    if (faq.length < 3) add(r, "low", "faq-few", `Nur ${faq.length} FAQ.`);
    if (r.description.length < 80 || r.description.length > 200) add(r, "low", "description-length", `Beschreibung ${r.description.length} Zeichen (Meta-Description ideal 80–160).`);
    if (steps.length < 3) add(r, "medium", "steps-few", `Nur ${steps.length} Schritte.`);
    if (ing.length < 3) add(r, "medium", "ingredients-few", `Nur ${ing.length} Zutaten.`);
    if (/\.\.\.|…\s*$/.test(r.description)) add(r, "low", "description-truncated", "Beschreibung endet mit Auslassungspunkten.");
  }

  // duplicates / near duplicates by title keywords
  const sig = (r) => [...new Set(words(r.title).map(stem))].sort().join("|");
  const seen = new Map();
  for (const r of recipes) {
    const s = sig(r);
    if (seen.has(s)) {
      const o = seen.get(s);
      issues.push({ id: r.id, slug: r.slug, title: r.title, severity: "medium", type: "near-duplicate", msg: `Titel sehr ähnlich zu #${o.id} "${o.title}".` });
    } else seen.set(s, r);
  }

  const bySev = { high: 0, medium: 0, low: 0 };
  const byType = {};
  for (const i of issues) { bySev[i.severity]++; byType[i.type] = (byType[i.type] || 0) + 1; }
  const flagged = new Set(issues.map((i) => i.id)).size;

  const lines = [];
  lines.push(`# Rezept-Audit (${new Date().toISOString().slice(0, 10)})`);
  lines.push(`\nRezepte gesamt: ${recipes.length}, davon veröffentlicht: ${recipes.filter((r) => r.published).length}, mit mind. einem Hinweis: ${flagged}`);
  lines.push(`\nHinweise: hoch ${bySev.high}, mittel ${bySev.medium}, niedrig ${bySev.low}\n`);
  lines.push("## Nach Typ\n");
  for (const [t, n] of Object.entries(byType).sort((a, b) => b[1] - a[1])) lines.push(`- ${t}: ${n}`);
  for (const sev of ["high", "medium"]) {
    lines.push(`\n## Schwere: ${sev}\n`);
    for (const i of issues.filter((x) => x.severity === sev)) lines.push(`- #${i.id} ${i.title} [${i.type}] ${i.msg}`);
  }
  lines.push("\n## Schwere: low (nur Zählung je Typ, Details in audit-report.json)\n");
  fs.writeFileSync(path.join(__dirname, "audit-report.md"), lines.join("\n"));
  fs.writeFileSync(path.join(__dirname, "audit-report.json"), JSON.stringify(issues, null, 1));
  console.log("recipes", recipes.length, "flagged", flagged, bySev, byType);
  await p.$disconnect();
})();
