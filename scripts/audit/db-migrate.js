// Sicheres Migrations-Werkzeug für die Zeitfelder und den Blog.
//   node --env-file=.env scripts/audit/db-migrate.js <befehl> --schema=<public|migtest|...> [--snap=datei] [--yes]
// Befehle: clone-live | snapshot | migrate | apply | compare | export | clear-times | rollback
// Alle SQL-Befehle sind auf das angegebene Schema beschränkt. Die alten Spalten werden nie verändert.
const fs = require("fs");
const crypto = require("crypto");
const path = require("path");
const { PrismaClient } = require("@prisma/client");

const arg = (n, d) => (process.argv.find((a) => a.startsWith("--" + n + "=")) || "").split("=")[1] ?? d;
const cmd = process.argv[2];
const S = arg("schema", "");
const YES = process.argv.includes("--yes");
if (!/^[a-z_]+$/.test(S)) { console.error("--schema=<name> fehlt oder ist ungültig"); process.exit(2); }
const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
const prisma = new PrismaClient({ datasources: { db: { url: url.replace(/[?&]schema=[^&]*/, "") } } });

// Spalten der Recipe-Tabelle VOR der Migration (Stand der Live-Datenbank).
const OLD_RECIPE_COLS = ["id", "slug", "title", "description", "category", "prepTime", "cookTime", "servings", "difficulty", "imageUrl", "ingredients", "steps", "story", "tips", "faq", "published", "views", "createdAt", "updatedAt", "products"];
const NEW_RECIPE_COLS = ["bakeTime", "chillTime", "restTime", "proofTime", "marinateTime", "freezeTime", "totalTimeMinutes", "timeNote", "timesReviewed", "timesEstimated", "servingsUnit", "contentUpdatedAt"];
const q = (t) => `"${S}"."${t}"`;
const sha = (o) => crypto.createHash("sha256").update(JSON.stringify(o, (_k, v) => (typeof v === "bigint" ? Number(v) : v))).digest("hex");
const dir = __dirname;

function qualifiedMigrationSql(file) {
  return fs.readFileSync(path.join(dir, file), "utf8").replace(/\r\n/g, "\n")
    .replace(/(TABLE (?:IF EXISTS )?|ON |REFERENCES )"(Recipe|BlogCategory|BlogPost)"/g, `$1"${S}"."$2"`)
    .replace(/"public"\."/g, `"${S}"."`);
}
async function runSql(sql) {
  const stmts = sql.split(/;\s*\n/).map((s) => s.replace(/^(\s*--[^\n]*\n)+/g, "").trim()).filter(Boolean);
  for (const s of stmts) await prisma.$executeRawUnsafe(s);
  return stmts.length;
}
async function colsOf(table) {
  const r = await prisma.$queryRawUnsafe(`SELECT column_name FROM information_schema.columns WHERE table_schema=$1 AND table_name=$2 ORDER BY ordinal_position`, S, table);
  return r.map((x) => x.column_name);
}

async function snapshot() {
  const have = await colsOf("Recipe");
  const miss = OLD_RECIPE_COLS.filter((c) => !have.includes(c));
  if (miss.length) throw new Error("Alte Spalten fehlen: " + miss.join(","));
  const cols = OLD_RECIPE_COLS.map((c) => `"${c}"`).join(",");
  const rows = await prisma.$queryRawUnsafe(`SELECT ${cols} FROM ${q("Recipe")} ORDER BY id`);
  const photos = await prisma.$queryRawUnsafe(`SELECT * FROM ${q("ReaderPhoto")} ORDER BY id`).catch(() => []);
  const snap = { schema: S, takenAt: new Date().toISOString(), recipeCount: rows.length, photoCount: photos.length, // Besucherzähler (views) und updatedAt ändern sich im Live-Betrieb laufend und zählen nicht zum Inhalt.
    recipeHash: Object.fromEntries(rows.map((r) => { const { views, updatedAt, ...content } = r; return [r.id, sha(content)]; })),
    views: Object.fromEntries(rows.map((r) => [r.id, r.views])), slugs: Object.fromEntries(rows.map((r) => [r.id, r.slug])), images: Object.fromEntries(rows.map((r) => [r.id, r.imageUrl])), photoHash: sha(photos), allCols: have };
  return snap;
}

async function main() {
  if (cmd === "clone-live") {
    if (S === "public") throw new Error("clone-live nie auf public");
    await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${S}" CASCADE`);
    await prisma.$executeRawUnsafe(`CREATE SCHEMA "${S}"`);
    await prisma.$executeRawUnsafe(`CREATE TABLE ${q("Recipe")} (LIKE "public"."Recipe" INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES)`);
    await prisma.$executeRawUnsafe(`INSERT INTO ${q("Recipe")} SELECT * FROM "public"."Recipe"`);
    await prisma.$executeRawUnsafe(`CREATE TABLE ${q("ReaderPhoto")} (LIKE "public"."ReaderPhoto" INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES)`);
    await prisma.$executeRawUnsafe(`INSERT INTO ${q("ReaderPhoto")} SELECT * FROM "public"."ReaderPhoto"`);
    console.log("clone ok:", (await prisma.$queryRawUnsafe(`SELECT count(*)::int n FROM ${q("Recipe")}`))[0].n, "Rezepte in Schema", S);
  } else if (cmd === "snapshot") {
    const snap = await snapshot();
    const f = arg("snap", `snapshot-${S}.json`);
    fs.writeFileSync(f, JSON.stringify(snap));
    console.log("snapshot", f, "Rezepte:", snap.recipeCount, "Leserfotos:", snap.photoCount, "Spalten:", snap.allCols.length);
  } else if (cmd === "migrate") {
    if (S === "public" && !YES) throw new Error("Für public bitte --yes angeben (nur nach Freigabe)");
    const n = await runSql(qualifiedMigrationSql("migration-plan.sql"));
    console.log("migration ok:", n, "Anweisungen in", S);
  } else if (cmd === "apply") {
    if (S === "public" && !YES) throw new Error("Für public bitte --yes angeben (nur nach Freigabe)");
    const list = JSON.parse(fs.readFileSync(path.join(dir, "times-final.json"), "utf8"));
    let n = 0, miss = 0;
    for (const r of list) {
      const f = r.fields || {};
      const res = await prisma.$executeRawUnsafe(
        `UPDATE ${q("Recipe")} SET "bakeTime"=$1,"chillTime"=$2,"restTime"=$3,"proofTime"=$4,"marinateTime"=$5,"freezeTime"=$6,"timeNote"=$7,"timesReviewed"=$8,"timesEstimated"=$9,"servingsUnit"=$10 WHERE id=$11 AND slug=$12`,
        f.bakeTime ?? null, f.chillTime ?? null, f.restTime ?? null, f.proofTime ?? null, f.marinateTime ?? null, f.freezeTime ?? null,
        r.timeNote ?? null, !!r.timesReviewed, !!r.timesEstimated, r.servingsUnit ?? null, r.id, r.slug);
      if (res === 1) n++; else miss++;
    }
    console.log("apply ok:", n, "Rezepte aktualisiert,", miss, "nicht gefunden");
  } else if (cmd === "compare") {
    const before = JSON.parse(fs.readFileSync(arg("snap"), "utf8"));
    const after = await snapshot();
    const changed = Object.keys(before.recipeHash).filter((id) => before.recipeHash[id] !== after.recipeHash[id]);
    const slugDiff = Object.keys(before.slugs).filter((id) => before.slugs[id] !== after.slugs[id]);
    const viewsDiff = Object.keys(before.views || {}).filter((id) => before.views[id] !== after.views[id]);
    const imgDiff = Object.keys(before.images).filter((id) => before.images[id] !== after.images[id]);
    const have = after.allCols;
    const newCols = NEW_RECIPE_COLS.filter((c) => have.includes(c));
    let touched = null;
    if (newCols.length) touched = (await prisma.$queryRawUnsafe(`SELECT count(*)::int n FROM ${q("Recipe")} WHERE "timesReviewed" OR "timesEstimated" OR "timeNote" IS NOT NULL OR "servingsUnit" IS NOT NULL OR "chillTime" IS NOT NULL OR "restTime" IS NOT NULL OR "proofTime" IS NOT NULL OR "marinateTime" IS NOT NULL OR "freezeTime" IS NOT NULL`))[0].n;
    console.log(JSON.stringify({ schema: S, recipesBefore: before.recipeCount, recipesAfter: after.recipeCount, changedContentColumns: changed.length, visitorCounterOnlyChanges: viewsDiff.length, slugChanges: slugDiff.length, imageUrlChanges: imgDiff.length, readerPhotosSame: before.photoHash === after.photoHash && before.photoCount === after.photoCount, newColumnsPresent: newCols.length, recipesWithNewData: touched }));
    if (changed.length || slugDiff.length || imgDiff.length || before.recipeCount !== after.recipeCount) { console.log("ABWEICHUNG", changed.slice(0, 10)); process.exitCode = 1; }
  } else if (cmd === "clear-times") {
    // Setzt nur die neuen Zeitdaten zurück (Spalten bleiben). Alte Daten bleiben unberührt.
    if (S === "public" && !YES) throw new Error("Für public bitte --yes angeben");
    const n = await prisma.$executeRawUnsafe(`UPDATE ${q("Recipe")} SET "bakeTime"=NULL,"chillTime"=NULL,"restTime"=NULL,"proofTime"=NULL,"marinateTime"=NULL,"freezeTime"=NULL,"totalTimeMinutes"=NULL,"timeNote"=NULL,"timesReviewed"=false,"timesEstimated"=false,"servingsUnit"=NULL`);
    console.log("clear-times ok:", n, "Zeilen zurückgesetzt");
  } else if (cmd === "export") {
    const have = await colsOf("Recipe");
    const newCols = NEW_RECIPE_COLS.filter((c) => have.includes(c));
    const recipes = newCols.length ? await prisma.$queryRawUnsafe(`SELECT id, ${newCols.map((c) => `"${c}"`).join(",")} FROM ${q("Recipe")} ORDER BY id`) : [];
    const posts = await prisma.$queryRawUnsafe(`SELECT * FROM ${q("BlogPost")} ORDER BY id`).catch(() => []);
    const cats = await prisma.$queryRawUnsafe(`SELECT * FROM ${q("BlogCategory")} ORDER BY id`).catch(() => []);
    const f = arg("out", `export-new-data-${S}-${Date.now()}.json`);
    fs.writeFileSync(f, JSON.stringify({ exportedAt: new Date().toISOString(), schema: S, recipes, blogCategories: cats, blogPosts: posts }, (_k, v) => (typeof v === "bigint" ? Number(v) : v)));
    console.log("export", f, "Rezeptdaten:", recipes.length, "Blogartikel:", posts.length, "Kategorien:", cats.length);
  } else if (cmd === "rollback") {
    if (S === "public" && !YES) throw new Error("Für public bitte --yes angeben");
    const n = await runSql(qualifiedMigrationSql("rollback-plan.sql"));
    console.log("rollback ok:", n, "Anweisungen in", S);
  } else {
    console.log("Befehle: clone-live | snapshot | migrate | apply | compare | export | rollback");
  }
}
main().catch((e) => { console.error("FEHLER:", String(e.message || e).split("\n").filter(Boolean).slice(-3).join(" | ")); process.exitCode = 1; }).finally(() => prisma.$disconnect());
