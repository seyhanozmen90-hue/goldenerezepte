// Benennt Slugs gemäß 2026-11-24-slug-map.json um (nur die angegebenen IDs), vorher Backup.
// Die 301-Weiterleitung alt -> neu steckt bereits in src/lib/slugRedirects.ts.
// Aufruf: node --env-file=.env scripts/new-recipes/rename-slugs.js <id> <id> ...
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const { revalidate } = require("./revalidate");

const prisma = new PrismaClient();
const map = JSON.parse(fs.readFileSync(path.join(__dirname, "2026-11-24-slug-map.json"), "utf8"));

(async () => {
  const ids = process.argv.slice(2).map(Number);
  const rows = await prisma.recipe.findMany({ where: { id: { in: ids } } });
  fs.writeFileSync(path.join(__dirname, `backup-${Date.now()}.json`), JSON.stringify(rows, null, 1));
  const paths = ["/rezepte", "/"];
  for (const r of rows) {
    const entry = map[r.slug];
    if (!entry || entry.id !== r.id) { console.log(`#${r.id}: nicht in der Karte, übersprungen`); continue; }
    if (await prisma.recipe.findUnique({ where: { slug: entry.to } })) { console.log(`#${r.id}: Ziel-Slug existiert schon: ${entry.to}`); continue; }
    await prisma.recipe.update({ where: { id: r.id }, data: { slug: entry.to } });
    paths.push(`/rezepte/${r.slug}`, `/rezepte/${entry.to}`);
    console.log(`#${r.id}: ${r.slug.slice(0, 40)}… -> ${entry.to}`);
  }
  await revalidate(paths);
})().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => prisma.$disconnect());
