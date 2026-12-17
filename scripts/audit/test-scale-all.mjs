import { scaleLine } from "../../src/lib/scale.ts";
import fs from "node:fs";
const file = fs.readdirSync("scripts/new-recipes").filter((f) => f.startsWith("backup-overhaul-")).sort().pop();
const data = JSON.parse(fs.readFileSync("scripts/new-recipes/" + file, "utf8"));
const recipes = Array.isArray(data) ? data : data.recipes;
const bad = []; let lines = 0, changed = 0;
const num = (s) => parseFloat(s.replace(",", "."));
for (const r of recipes) {
  let ing; try { ing = JSON.parse(r.ingredients); } catch { continue; }
  for (const l of ing) {
    if (/^\s*(?:Für|Zum|Zur|Zu|Optional)\b.*:\s*$/.test(l) || l.endsWith(":")) continue;
    for (const f of [0.5, 1.5, 2, 3]) {
      lines++;
      let out; try { out = scaleLine(l, f); } catch (e) { bad.push([r.id, "THROW", l, f, String(e)]); continue; }
      if (out !== l) changed++;
      if (/NaN|undefined|Infinity|\d\.\d{3,}/.test(out)) bad.push([r.id, "FORMAT", l, f, out]);
      // Haupt-Gramm vs. Klammer-Gramm müssen im gleichen Verhältnis stehen
      const m = l.match(/^\s*([\d.,]+)\s*(g|kg|ml|l)\b.*\(\s*(?:ca\.\s*)?([\d.,]+)\s*(g|ml)\b/i);
      const o = out.match(/^\s*([\d.,]+)\s*(g|kg|ml|l)\b.*\(\s*(?:ca\.\s*)?([\d.,]+)\s*(g|ml)\b/i);
      if (m && o && m[2] === m[4] && o[2] === o[4]) {
        const rIn = num(m[3]) / num(m[1]), rOut = num(o[3]) / num(o[1]);
        if (Math.abs(rIn - rOut) / rIn > 0.12) bad.push([r.id, "PAREN-RATIO", l, f, out]);
      }
    }
  }
}
console.log({ recipes: recipes.length, lines, changed, problems: bad.length });
for (const b of bad.slice(0, 25)) console.log(b.join(" | "));
