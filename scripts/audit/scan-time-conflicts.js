// Nur lesen: sucht Zeitwidersprüche zwischen Beschreibung, Story (Wissenswertes), Schritten, Tipps, FAQ und den Zeitfeldern.
const fs = require("fs");
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
const j = (s) => { try { return JSON.parse(s || "null"); } catch { return null; } };
const UNIT = "(?:(Minuten|Minute|Min\\.?)|(Stunden|Stunde|Std\\.?)|(Tage|Tagen|Tag))";
const RE = new RegExp(`(\\d+(?:[.,]\\d+)?)(?:\\s*(?:–|-|bis)\\s*(\\d+(?:[.,]\\d+)?))?\\s*${UNIT}`, "gi");
const KINDS = [
  ["freeze", /gefrier|einfrier|tiefkühl|anfrier/i],
  ["marinate", /marinier|beiz|durchziehen/i],
  ["proof", /gehen lassen|aufgehen|Gehzeit|ruhen lassen.*Teig|Hefe/i],
  ["chill", /kühl|kalt stellen|fest werden|durchkühl|abkühl/i],
  ["bake", /backen|backofen|ofen|garen|gart|köcheln|braten|kochen|schmoren/i],
];
function mins(m) { const a = parseFloat(m[1].replace(",", ".")); const b = m[2] ? parseFloat(m[2].replace(",", ".")) : a; const f = m[3] ? 1 : m[4] ? 60 : 1440; return [a * f, b * f]; }
function facts(text, section) {
  const out = [];
  for (const s of String(text || "").split(/(?<=[.!?])\s+|\n/)) {
    RE.lastIndex = 0; let m;
    while ((m = RE.exec(s))) {
      const [lo, hi] = mins(m);
      if (lo < 5 || m[5]) continue; // Tage = Aufbewahrung, nicht Zubereitung
      if (/hält|haltbar|aufbewahr|Vorrat|lagern|Monat|Woche|auftauen|antauen|aufwärmen/i.test(s)) continue;
      const kind = (KINDS.find(([, re]) => re.test(s)) || [])[0];
      if (!kind) continue;
      const opt = /alternativ|optional|falls|wer |für besonders|auf dem Grill|bei Bedarf|statt|oder länger|aufbewahr|haltbar|hält sich|bis zu|auftauen|antauen|einfrieren\b.*Monat/i.test(s);
      out.push({ section, kind, lo, hi, opt, text: s.slice(0, 200) });
    }
  }
  return out;
}
(async () => {
  const all = await p.recipe.findMany();
  const flags = [];
  for (const r of all) {
    const F = [];
    F.push(...facts(r.description, "Beschreibung"), ...facts(r.story, "Wissenswertes"));
    (j(r.steps) || []).forEach((s, i) => F.push(...facts(s, "Schritt " + (i + 1))));
    (j(r.tips) || []).forEach((s, i) => F.push(...facts(typeof s === "string" ? s : s.text || JSON.stringify(s), "Tipp " + (i + 1))));
    (j(r.faq) || []).forEach((f, i) => F.push(...facts((f.q || "") + " " + (f.a || ""), "FAQ " + (i + 1))));
    const probs = [];
    for (const kind of ["freeze", "marinate", "proof", "chill", "bake"]) {
      const k = F.filter((f) => f.kind === kind && !f.opt);
      const steps = k.filter((f) => f.section.startsWith("Schritt"));
      const others = k.filter((f) => !f.section.startsWith("Schritt"));
      for (const o of others) for (const s of steps) {
        const overlap = o.lo <= s.hi * 1.01 && o.hi >= s.lo * 0.99;
        const ratio = Math.max(o.hi, s.hi) / Math.max(1, Math.min(o.lo, s.lo));
        if (!overlap && ratio >= 1.6) probs.push(`${kind}: S[${s.text.slice(0,150)}] vs O[${o.text.slice(0,150)}] ${s.section} "${s.lo === s.hi ? s.lo : s.lo + "-" + s.hi} min" ≠ ${o.section} "${o.lo === o.hi ? o.lo : o.lo + "-" + o.hi} min"`);
      }
    }
    // Gesamtzeit-Behauptungen im Text ("in 15 Minuten", "nur 20 Minuten")
    const tot = (r.prepTime || 0) + (r.cookTime || 0) + (r.bakeTime || 0) + (r.chillTime || 0) + (r.restTime || 0) + (r.proofTime || 0) + (r.marinateTime || 0) + (r.freezeTime || 0);
    for (const sec of [["Beschreibung", r.description], ["Wissenswertes", r.story]]) {
      for (const s of String(sec[1] || "").split(/(?<=[.!?])\s+/)) {
        const m = s.match(/(?:in|nur|schon nach|innerhalb von|in nur|in etwa|in rund|ca\.?|etwa)\s+(\d+)\s*(Minuten|Min\.)/i);
        if (m && /(auf dem Tisch|fertig|Feierabend|schnell|zubereit|gelingt|steht)/i.test(s)) { const c = +m[1]; if (c < tot * 0.75 && tot - c >= 8 && !(r.marinateTime || r.chillTime || r.freezeTime || r.proofTime)) probs.push(`Gesamtzeit: ${sec[0]} sagt ${c} Min., Felder ergeben ${tot} Min.: "${s.slice(0, 110)}"`); }
      }
    }
    if (probs.length) flags.push({ id: r.id, title: r.title, published: r.published, probs });
  }
  fs.writeFileSync("scripts/audit/time-conflict-scan.json", JSON.stringify(flags, null, 1));
  console.log("Rezepte:", all.length, "mit möglichen Widersprüchen:", flags.length, "| davon Typ Gesamtzeit:", flags.filter((f) => f.probs.some((x) => x.startsWith("Gesamtzeit"))).length);
    for (const f of flags) console.log("#"+f.id+" "+f.title.slice(0,34)+"\n  "+f.probs.slice(0,2).map(x=>x.slice(0,420)).join("\n  "));
  const has = (r) => ["bakeTime", "chillTime", "restTime", "proofTime", "marinateTime", "freezeTime"].some((k) => r[k] != null) || r.timesEstimated || r.timesReviewed || r.timeNote;
  const withTime = all.filter(has), unitOnly = all.filter((r) => !has(r) && r.servingsUnit);
  console.log("ZÄHLUNG: mit Zeitdaten", withTime.length, "(geschätzt", all.filter((r) => r.timesEstimated).length, "| exakt/geprüft", all.filter((r) => r.timesReviewed && !r.timesEstimated).length, ") + nur Einheit", unitOnly.length, "= geändert", withTime.length + unitOnly.length, "| Einheit Stück gesamt", all.filter((r) => r.servingsUnit).length);
  await p.$disconnect();
})();
