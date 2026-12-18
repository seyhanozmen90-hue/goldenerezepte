// Sicheres Rezept-Backup OHNE personenbezogene Daten (keine Leserfotos, keine Kontaktnachrichten).
//   node --env-file=.env scripts/audit/backup-recipes.js backup [--out=datei.json]
//   node --env-file=.env scripts/audit/backup-recipes.js verify --file=datei.json
//   node scripts/audit/backup-recipes.js strip --file=altes-backup.json   (schreibt eine Kopie *-ohne-personendaten.json ohne Leserfotos; das Original bleibt unverändert)
// verify stellt die Datei in ein temporäres Schema (backupverify) wieder her, vergleicht Zeile für Zeile mit public
// (ohne die laufenden Zähler views/updatedAt) und löscht das temporäre Schema wieder. Public wird nie verändert.
const fs = require("fs");
const { PrismaClient } = require("@prisma/client");
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
const prisma = new PrismaClient({ datasources: { db: { url: url.replace(/[?&]schema=[^&]*/, "") } } });
const arg = (n, d) => (process.argv.find((a) => a.startsWith("--" + n + "=")) || "").split("=").slice(1).join("=") || d;
const TABLES = ["Recipe", "BlogCategory", "BlogPost"];
const SKIP = new Set(["views", "updatedAt"]);
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
const ser = (_k, v) => (typeof v === "bigint" ? Number(v) : v);
const norm = (row) => JSON.stringify(Object.fromEntries(Object.entries(row).filter(([k]) => !SKIP.has(k)).sort(([a], [b]) => a.localeCompare(b))), ser);

async function dump(schema) {
  const out = {};
  for (const t of TABLES) out[t] = await prisma.$queryRawUnsafe(`SELECT * FROM "${schema}"."${t}" ORDER BY id`);
  return out;
}

(async () => {
  const cmd = process.argv[2];
  if (cmd === "backup") {
    const data = await dump("public");
    const f = arg("out", `scripts/new-recipes/backup-recipes-${Date.now()}.json`);
    fs.writeFileSync(f, JSON.stringify({ exportedAt: new Date().toISOString(), note: "ohne Leserfotos und Kontaktnachrichten", ...data }, ser));
    console.log("Backup:", f, Object.entries(data).map(([t, r]) => `${t}=${r.length}`).join(" "), "Größe", fs.statSync(f).size, "Bytes");
  } else if (cmd === "verify") {
    const file = arg("file", "");
    const b = JSON.parse(fs.readFileSync(file, "utf8"));
    const S = "backupverify";
    await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${S}" CASCADE`);
    await prisma.$executeRawUnsafe(`CREATE SCHEMA "${S}"`);
    try {
      for (const t of TABLES) {
        await prisma.$executeRawUnsafe(`CREATE TABLE "${S}"."${t}" (LIKE "public"."${t}" INCLUDING DEFAULTS INCLUDING CONSTRAINTS)`);
        const rows = b[t] || [];
        for (const r of rows) {
          const cols = Object.keys(r);
          await prisma.$executeRawUnsafe(`INSERT INTO "${S}"."${t}" (${cols.map((c) => `"${c}"`).join(",")}) VALUES (${cols.map((_c, i) => `$${i + 1}`).join(",")})`,
            ...cols.map((c) => (typeof r[c] === "string" && ISO.test(r[c]) ? new Date(r[c]) : r[c])));
        }
      }
      const live = await dump("public");
      const back = await dump(S);
      let ok = true;
      for (const t of TABLES) {
        const a = new Map(live[t].map((r) => [r.id, norm(r)]));
        const c = new Map(back[t].map((r) => [r.id, norm(r)]));
        let diff = 0;
        for (const [id, v] of c) if (a.get(id) !== v) diff++;
        // Zeilen, die seit dem Backup neu in public hinzugekommen sind, zählen nicht als Abweichung.
        const missing = [...c.keys()].filter((id) => !a.has(id)).length;
        console.log(`${t}: Backup ${c.size} Zeilen, wiederhergestellt ${back[t].length}, live ${a.size}, abweichend ${diff}, nur im Backup ${missing}`);
        if (diff || missing || back[t].length !== (b[t] || []).length) ok = false;
      }
      console.log(ok ? "ERGEBNIS: Backup ist vollständig wiederherstellbar und stimmt mit live überein." : "ERGEBNIS: ABWEICHUNGEN – Backup nicht verwenden!");
    } finally {
      await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${S}" CASCADE`);
    }
  } else if (cmd === "strip") {
    const file = arg("file", "");
    const b = JSON.parse(fs.readFileSync(file, "utf8"));
    const n = (b.readerPhotos || b.photos || []).length;
    delete b.readerPhotos; delete b.photos;
    const out = file.replace(/\.json$/, "-ohne-personendaten.json");
    fs.writeFileSync(out, JSON.stringify(b));
    console.log("Kopie ohne Leserfotos:", out, "(entfernte Fotozeilen:", n + ")");
  } else console.log("Befehle: backup | verify --file=... | strip --file=...");
})().catch((e) => { console.error("FEHLER:", String(e.message || e).split("\n").filter(Boolean).slice(-3).join(" | ")); process.exitCode = 1; }).finally(() => prisma.$disconnect());
