import { PrismaClient } from "@prisma/client";
import { findRelated, profileOf } from "../../src/lib/related.ts";
const p = new PrismaClient();
const all = await p.recipe.findMany({ where: { published: true }, select: { id:true, slug:true, title:true, description:true, category:true, ingredients:true, prepTime:true, cookTime:true, imageUrl:true } });
const ids = process.argv.slice(2).map(Number);
for (const id of ids) {
  const cur = all.find(r => r.id === id);
  const prof = profileOf(cur);
  console.log(`\n#${id} ${cur.title} [${cur.category}] sweet=${prof.sweet} type=${prof.type}`);
  for (const r of findRelated(cur, all)) { const q = profileOf(r); console.log(`   - #${r.id} ${r.title} [${r.category}] sweet=${q.sweet} type=${q.type}`); }
}
// global check: how many recipes get a mixed sweet/savory result (should be 0) and counts
let sweetN = 0; for (const r of all) if (profileOf(r).sweet) sweetN++;
console.log("\nsweet:", sweetN, "savory:", all.length - sweetN);
await p.$disconnect();
