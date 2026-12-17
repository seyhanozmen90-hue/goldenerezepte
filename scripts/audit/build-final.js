// Baut times-final.json (Anwendungsdaten) und times-manuelle-pruefung.csv aus den Entscheidungen.
const fs = require("fs");
const dec = [1, 2, 3, 4].flatMap((i) => require("./time-decisions-" + i + ".js"));
const prop = JSON.parse(fs.readFileSync("time-proposals.json", "utf8"));
const manual = JSON.parse(fs.readFileSync("time-manual-review.json", "utf8"));
const manualArr = Array.isArray(manual) ? manual : manual.items;
const nb = fs.readdirSync("../new-recipes").filter((f) => f.startsWith("backup-before-times-")).sort().pop();
const R = new Map(JSON.parse(fs.readFileSync("../new-recipes/" + nb, "utf8")).recipes.map((r) => [r.id, r]));
const KEY = { c: "chillTime", r: "restTime", p: "proofTime", m: "marinateTime", f: "freezeTime", b: "bakeTime" };
// Kuchen und Salate bleiben bei "Portionen" (Titel-Heuristik hatte sie fälschlich als Stück erkannt).
const NOT_STUECK = new Set([74, 97, 125]);
const stueck = new Map(prop.filter((x) => x.servingsUnit && !NOT_STUECK.has(x.id)).map((x) => [x.id, x.servingsUnit]));
const out = new Map();

for (const [id, v, why] of dec) {
  const rec = { id, source: "geschätzt", fields: {}, timeNote: v.n || null, timesReviewed: true, timesEstimated: false, why };
  for (const [k, key] of Object.entries(KEY)) if (v[k] > 0) rec.fields[key] = v[k];
  rec.timesEstimated = Object.keys(rec.fields).length > 0;
  if (!rec.timesEstimated) rec.source = "keine Wartezeit";
  out.set(id, rec);
}
// 27 eindeutig im Text genannte Zeiten (nicht geschätzt)
for (const x of prop) {
  if (out.has(x.id) || !x.timesReviewed) continue;
  out.set(x.id, { id: x.id, source: "aus Text", fields: { ...x.values }, timeNote: x.timeNote || null, timesReviewed: true, timesEstimated: false, why: "Süre metinde net yazıyor (tek ve kesin değer)." });
}
// Stück-Einheit
for (const [id, unit] of stueck) {
  const rec = out.get(id) || { id, source: "nur Einheit", fields: {}, timeNote: null, timesReviewed: false, timesEstimated: false, why: "Adet birimi (Stück) önerisi." };
  rec.servingsUnit = unit;
  out.set(id, rec);
}
const list = [...out.values()].map((r) => {
  const rec = R.get(r.id);
  return { ...r, slug: rec.slug, title: rec.title, url: "https://goldene-rezepte.com/rezepte/" + rec.slug, published: !!rec.published };
}).sort((a, b) => a.id - b.id);
fs.writeFileSync("times-final.json", JSON.stringify(list, null, 1));

// CSV
const reasons = new Map(manualArr.map((m) => [m.id, (m.reasons || []).join(" | ")]));
const fmt = (m) => (m ? `${Math.floor(m / 60) ? Math.floor(m / 60) + " Std. " : ""}${m % 60 ? (m % 60) + " Min." : ""}`.trim() : "");
const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
const head = ["ID", "Titel", "URL", "Kategorie", "Status", "Vorbereitung (Min.)", "Koch-/Backzeit (Min.)", "Erkanntes Problem", "Kühlzeit (Min.)", "Ruhezeit (Min.)", "Gehzeit (Min.)", "Marinierzeit (Min.)", "Gefrierzeit (Min.)", "Neue Gesamtzeit", "Zeithinweis (Anzeige)", "Art", "Begründung / Annahme (TR)"];
const rows = [head.map(q).join(";")];
let n = 0;
for (const r of list) {
  const rec = R.get(r.id);
  if (!manualArr.find((m) => m.id === r.id)) continue; // CSV = die 140 manuellen Fälle
  const f = r.fields;
  const total = (rec.prepTime || 0) + (rec.cookTime || 0) + ["bakeTime", "chillTime", "restTime", "proofTime", "marinateTime", "freezeTime"].reduce((s, k) => s + (f[k] || 0), 0);
  rows.push([r.id, r.title, r.url, rec.category, rec.published ? "veröffentlicht" : "Entwurf", rec.prepTime, rec.cookTime, reasons.get(r.id) || "", f.chillTime || "", f.restTime || "", f.proofTime || "", f.marinateTime || "", f.freezeTime || "", (r.timesEstimated ? "ca. " : "") + fmt(total), r.timeNote || "", r.timesEstimated ? "Schätzung (ca.)" : "keine Wartezeit nötig", r.why].map(q).join(";"));
  n++;
}
fs.writeFileSync("times-manuelle-pruefung.csv", "﻿" + rows.join("\r\n"));
const est = list.filter((r) => r.timesEstimated).length;
console.log({ records: list.length, estimated: est, fromText: list.filter((r) => r.source === "aus Text").length, noWait: list.filter((r) => r.source === "keine Wartezeit").length, stueck: list.filter((r) => r.servingsUnit).length, csvRows: n });
// Plausibilitätsliste: längste Gesamtzeiten
const tot = list.filter((r) => r.timesEstimated).map((r) => { const rec = R.get(r.id); const w = Object.values(r.fields).reduce((s, v) => s + v, 0); return [r.id, r.title.slice(0, 38), (rec.prepTime || 0) + (rec.cookTime || 0) + w]; }).sort((a, b) => b[2] - a[2]);
console.log("top5", JSON.stringify(tot.slice(0, 6)), "| shortest", JSON.stringify(tot.slice(-4)));
