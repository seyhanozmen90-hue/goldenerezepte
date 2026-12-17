// Stellt Rezepte und Leserfotos aus einem JSON-Backup (backup-before-times-*.json) wieder her.
//   node --env-file=.env scripts/audit/restore-from-backup.js --file=<backup.json> --schema=<name> [--mode=missing|full] [--create-empty] [--yes]
// mode=missing (Standard): fügt nur fehlende Zeilen ein, überschreibt nichts.
// mode=full: überschreibt zusätzlich die ALTEN Spalten bestehender Zeilen mit den Backup-Werten (neue Spalten bleiben unberührt).
// --create-empty: legt (nur für Testschemas) leere Tabellen nach dem Muster von public an. Für public nur mit --yes.
const fs = require("fs");
const { PrismaClient } = require("@prisma/client");
const arg = (n, d) => (process.argv.find((a) => a.startsWith("--" + n + "=")) || "").split("=")[1] ?? d;
const S = arg("schema", "");
const mode = arg("mode", "missing");
if (!/^[a-z_]+$/.test(S)) { console.error("--schema fehlt"); process.exit(2); }
if (S === "public" && !process.argv.includes("--yes")) { console.error("Für public bitte --yes angeben"); process.exit(2); }
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
const prisma = new PrismaClient({ datasources: { db: { url: url.replace(/[?&]schema=[^&]*/, "") } } });
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
const val = (v) => (typeof v === "string" && ISO.test(v) ? new Date(v) : v);

async function restoreTable(table, rows) {
  if (!rows.length) return 0;
  const cols = Object.keys(rows[0]);
  const list = cols.map((c) => `"${c}"`).join(",");
  const upd = cols.filter((c) => c !== "id").map((c) => `"${c}"=EXCLUDED."${c}"`).join(",");
  const conflict = mode === "full" ? `ON CONFLICT (id) DO UPDATE SET ${upd}` : `ON CONFLICT (id) DO NOTHING`;
  let n = 0;
  for (const r of rows) {
    const ph = cols.map((_c, i) => `$${i + 1}`).join(",");
    n += await prisma.$executeRawUnsafe(`INSERT INTO "${S}"."${table}" (${list}) VALUES (${ph}) ${conflict}`, ...cols.map((c) => val(r[c])));
  }
  return n;
}

(async () => {
  const b = JSON.parse(fs.readFileSync(arg("file"), "utf8"));
  if (process.argv.includes("--create-empty")) {
    if (S === "public") throw new Error("--create-empty nie auf public");
    await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${S}" CASCADE`);
    await prisma.$executeRawUnsafe(`CREATE SCHEMA "${S}"`);
    for (const t of ["Recipe", "ReaderPhoto"]) await prisma.$executeRawUnsafe(`CREATE TABLE "${S}"."${t}" (LIKE "public"."${t}" INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES)`);
  }
  const a = await restoreTable("Recipe", b.recipes);
  const p = await restoreTable("ReaderPhoto", b.readerPhotos || []);
  console.log(`restore (${mode}) in ${S}: ${a} Rezepte, ${p} Leserfotos eingefügt/aktualisiert (Backup: ${b.recipes.length} / ${(b.readerPhotos || []).length})`);
})().catch((e) => { console.error("FEHLER:", String(e.message || e).split("\n").filter(Boolean).slice(-3).join(" | ")); process.exitCode = 1; }).finally(() => prisma.$disconnect());
