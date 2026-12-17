// Detects explicitly stated waiting times in recipe steps and proposes structured values.
// Never invents or estimates minutes: only a single exact number per class becomes a value; ranges, "über Nacht",
// repeated or parallel waits and conflicts with tips go to the manual review list.
//
// Usage:
//   node scripts/audit/extract-times.js            -> reads LIVE (read-only), writes proposals + review list
//   node scripts/audit/extract-times.js --apply-test -> additionally writes proposals into the TEST schema only
const fs = require("fs");
const path = require("path");

const applyTest = process.argv.includes("--apply-test");
if (applyTest) Object.assign(process.env, require("./.test-env.json"));
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();

const TIME_RE = /(\d+(?:[.,]\d+)?)(?:\s*(?:–|-|bis|oder)\s*(\d+(?:[.,]\d+)?))?\s*(Stunden|Stunde|Std\.?|Minuten|Min\.?|Tagen|Tage|Tag)\b/gi;
const NIGHT_RE = /über nacht|ueber nacht|eine nacht|nachts/i;

const CLASS_PATTERNS = [
  ["freezeTime", /gefrier|einfrier|tiefkühl|anfrier|durchfrier|froren|ins gefrierfach/i],
  ["marinateTime", /marinier|einlegen|in der marinade/i],
  ["proofTime", /gehen lassen|aufgehen|gehzeit|gehen\b|hefeteig.*ruhen|verdoppel/i],
  ["chillTime", /kühl|kuehl|kalt stellen|durchkühl|fest werden|durchziehen im kühlschrank|im kühlschrank/i],
  ["restTime", /ruhen|rasten|quellen|einweichen|stehen lassen|ziehen lassen|durchziehen|abkühlen|auskühlen|abtropfen/i],
];
const ACTIVE_RE = /backofen|backen|köcheln|kochen|braten|garen|rösten|erhitzen|frittieren|dünsten|dämpfen|schmoren|grillen|backzeit|kochzeit|garzeit|goldbraun|bei \d+\s*°/i;
const PARALLEL_RE = /\bwährend\b|\bin der zwischenzeit\b|\bgleichzeitig\b|\bderweil\b/i;

const toMin = (n, unit) => {
  const v = parseFloat(String(n).replace(",", "."));
  if (/^(Std|Stunde)/i.test(unit)) return Math.round(v * 60);
  if (/^Tag/i.test(unit)) return Math.round(v * 1440);
  return Math.round(v);
};
const fmtDe = (a, b, unit) => {
  const u = /^(Std|Stunde)/i.test(unit) ? "Stunden" : /^Tag/i.test(unit) ? "Tage" : "Minuten";
  return b ? `${a}–${b} ${u}` : `${a} ${u === "Stunden" && String(a) === "1" ? "Stunde" : u}`;
};

function waitsIn(text) {
  const found = [];
  // Work sentence by sentence so "backen ... 25 Minuten. Dann 10 Minuten ruhen lassen." stays separate.
  const sentences = text.split(/(?<=[.!?])\s+/);
  for (const sent of sentences) {
    let cls = null;
    for (const [name, re] of CLASS_PATTERNS) if (re.test(sent)) { cls = name; break; }
    const night = NIGHT_RE.test(sent);
    if (!cls && night) cls = /gefrier/i.test(sent) ? "freezeTime" : "chillTime";
    if (!cls) continue;
    const parallel = PARALLEL_RE.test(sent);
    let m, any = false;
    TIME_RE.lastIndex = 0;
    while ((m = TIME_RE.exec(sent))) {
      // A time directly tied to baking/cooking in the same clause is active time, not a wait.
      const around = sent.slice(Math.max(0, m.index - 45), m.index + m[0].length + 20);
      if (ACTIVE_RE.test(around) && !CLASS_PATTERNS.some(([, re]) => re.test(around))) continue;
      const a = toMin(m[1], m[3]);
      const b = m[2] ? toMin(m[2], m[3]) : null;
      if ((b ?? a) < 10) continue; // Kurze Pausen (unter 10 Min.) gehören zum normalen Arbeitsablauf
      any = true;
      found.push({ cls, min: a, max: b, label: fmtDe(m[1], m[2], m[3]), night, parallel, sent: sent.slice(0, 160) });
    }
    if (night && !any) found.push({ cls, min: null, max: null, label: "über Nacht", night: true, parallel, sent: sent.slice(0, 160) });
  }
  return found;
}

const UNIT_STUECK = /brötchen|schrippen|kekse|plätzchen|muffins|pralinen|kipferl|cookies|taler|häppchen|törtchen|küchlein|kringel|makronen|konfekt|mützchen|bällchen|sticks|taschen|röllchen|schnecken/i;

(async () => {
  const recipes = await p.recipe.findMany({ where: applyTest ? {} : { published: true }, orderBy: { id: "asc" } });
  const proposals = [];
  const manual = [];
  let withWaits = 0, clean = 0;

  for (const r of recipes) {
    let steps = []; let tips = [];
    try { steps = JSON.parse(r.steps); } catch {}
    try { tips = JSON.parse(r.tips || "[]"); } catch {}
    const stepWaits = waitsIn(steps.join(" "));
    const tipWaits = waitsIn(tips.join(" "));
    const prop = { id: r.id, slug: r.slug, title: r.title, values: {}, timeNote: null, timesReviewed: false, servingsUnit: null, reasons: [] };

    if (UNIT_STUECK.test(r.title) && r.servings >= 8) prop.servingsUnit = "Stück";

    if (stepWaits.length) {
      withWaits++;
      const byClass = {};
      for (const w of stepWaits) (byClass[w.cls] ||= []).push(w);
      const notes = [];
      let resolvable = true;
      for (const [cls, list] of Object.entries(byClass)) {
        const exact = list.filter((w) => w.min != null && w.max == null && !w.night);
        if (list.length === 1 && exact.length === 1 && !list[0].parallel) {
          prop.values[cls] = exact[0].min;
          // Conflict with a different number in the tips for the same class.
          const tipSame = tipWaits.filter((t) => t.cls === cls && t.min != null && t.min !== exact[0].min);
          if (tipSame.length) { resolvable = false; prop.reasons.push(`Tipps nennen für ${cls} andere Zeit (${tipSame.map((t) => t.label).join(", ")}) als die Schritte (${exact[0].label})`); }
        } else {
          resolvable = false;
          if (list.some((w) => w.night)) { notes.push(cls === "freezeTime" ? "über Nacht einfrieren" : "über Nacht kühlen"); prop.reasons.push(`${cls}: "über Nacht" (keine Minutenangabe möglich)`); }
          for (const w of list.filter((x) => x.max != null)) { notes.push(`ca. ${w.label} ${labelFor(cls)}`); prop.reasons.push(`${cls}: Zeitspanne ${w.label}`); }
          if (list.length > 1) prop.reasons.push(`${cls}: mehrere Angaben (${list.map((w) => w.label).join(", ")}), unklar ob nacheinander oder parallel`);
          if (list.some((w) => w.parallel)) prop.reasons.push(`${cls}: läuft möglicherweise parallel zu anderem Schritt ("während ...")`);
          // Do not store an exact number if it is part of an unclear group.
          delete prop.values[cls];
        }
      }
      if (notes.length) prop.timeNote = [...new Set(notes)].join("; ");
      if (resolvable) { prop.timesReviewed = true; clean++; }
      else {
        const exactAll = stepWaits.filter((w) => w.min != null && w.max == null && !w.night && !w.parallel);
        const suggest = exactAll.length && exactAll.length === stepWaits.length ? exactAll.reduce((a, w) => a + w.min, 0) : null;
        manual.push({ id: r.id, title: r.title, slug: r.slug, url: `https://goldene-rezepte.com/rezepte/${r.slug}`, reasons: prop.reasons, suggestSumIfSequential: suggest, steps: stepWaits.map((w) => `${w.cls}: ${w.label} | ${w.sent}`) });
      }
    }

    // Time statements in the tips with no counterpart in the steps are surfaced for review, not written.
    const stepsClasses = new Set(stepWaits.map((w) => w.cls));
    const tipOnly = tipWaits.filter((t) => !stepsClasses.has(t.cls));
    if (tipOnly.length && !stepWaits.length) {
      manual.push({ id: r.id, title: r.title, slug: r.slug, url: `https://goldene-rezepte.com/rezepte/${r.slug}`, reasons: [`Wartezeit nur in den Tipps: ${tipOnly.map((t) => `${t.cls} ${t.label}`).join("; ")}`], steps: [] });
    }
    proposals.push(prop);
  }

  function labelFor(cls) { return { freezeTime: "Gefrierzeit", chillTime: "Kühlzeit", proofTime: "Gehzeit", marinateTime: "Marinierzeit", restTime: "Ruhezeit" }[cls] || ""; }

  const out = path.join(__dirname, "time-proposals.json");
  fs.writeFileSync(out, JSON.stringify(proposals.filter((x) => Object.keys(x.values).length || x.timeNote || x.servingsUnit || x.timesReviewed), null, 1));
  fs.writeFileSync(path.join(__dirname, "time-manual-review.json"), JSON.stringify(manual, null, 1));
  const lines = ["# Manuelle Prüfung: Wartezeiten", "", `${manual.length} Rezepte brauchen eine menschliche Entscheidung.`, ""];
  for (const m of manual) { lines.push(`- #${m.id} ${m.title}`, `  ${m.url}`); for (const r of m.reasons) lines.push(`  - ${r}`); if (m.suggestSumIfSequential) lines.push(`  - Vorschlag, falls alles nacheinander läuft: ${m.suggestSumIfSequential} Min. Wartezeit`); }
  fs.writeFileSync(path.join(__dirname, "time-manual-review.md"), lines.join("\n"));

  let appliedN = 0;
  if (applyTest) {
    for (const x of proposals) {
      if (!Object.keys(x.values).length && !x.timeNote && !x.servingsUnit && !x.timesReviewed) continue;
      await p.recipe.update({ where: { id: x.id }, data: { ...x.values, timeNote: x.timeNote, timesReviewed: x.timesReviewed, servingsUnit: x.servingsUnit } });
      appliedN++;
    }
  }
  console.log(JSON.stringify({ recipes: recipes.length, withWaitsInSteps: withWaits, cleanlyStructured: clean, manualReview: manual.length, stueckProposals: proposals.filter((x) => x.servingsUnit).length, appliedToTestSchema: appliedN }, null, 1));
  await p.$disconnect();
})();
