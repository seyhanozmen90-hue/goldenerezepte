// Gibt Zeitfelder und alle zeitbezogenen Textstellen eines Rezepts aus (nur lesen).
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
const j = (s) => { try { return JSON.parse(s || "null"); } catch { return s; } };
const T = /(\d+[\d–\-,.]*\s*(Minuten|Min\b|Stunden|Std\b|Stunde|Tage|Tag)|über Nacht|Nacht|gefrier|einfrier|durchkühl|kühl stell|ruhen|gehen lassen|marinier)/i;
(async () => {
  for (const id of process.argv.slice(2).map(Number)) {
    const r = await p.recipe.findUnique({ where: { id } });
    console.log(`\n===== #${id} ${r.title} | ${r.slug}`);
    console.log(`prep ${r.prepTime} cook ${r.cookTime} bake ${r.bakeTime} chill ${r.chillTime} rest ${r.restTime} proof ${r.proofTime} marin ${r.marinateTime} freeze ${r.freezeTime} | note=${r.timeNote} est=${r.timesEstimated} rev=${r.timesReviewed} | serv ${r.servings} ${r.servingsUnit || ""}`);
    const sec = { DESC: r.description, STORY: r.story };
    for (const [k, v] of Object.entries(sec)) for (const s of String(v || "").split(/(?<=[.!?])\s+/)) if (T.test(s)) console.log(`[${k}]`, s.slice(0, 260));
    (j(r.steps) || []).forEach((s, i) => { if (T.test(s)) console.log(`[STEP ${i + 1}]`, s.slice(0, 300)); });
    (j(r.tips) || []).forEach((s, i) => { const t = typeof s === "string" ? s : JSON.stringify(s); if (T.test(t)) console.log(`[TIP ${i + 1}]`, t.slice(0, 300)); });
    (j(r.faq) || []).forEach((f, i) => { const t = JSON.stringify(f); if (T.test(t)) console.log(`[FAQ ${i + 1}]`, t.slice(0, 380)); });
  }
  await p.$disconnect();
})();
