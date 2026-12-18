// Fügt der Tabelle ReaderPhoto die optionale Spalte consentVersion hinzu (nur additiv, keine Daten werden verändert).
//   node --env-file=.env scripts/audit/db-add-consent-column.js --schema=public            (live)
//   node --env-file=.env scripts/audit/db-add-consent-column.js --schema=test              (Testschema)
//   ... --schema=public remove                                                             (rückgängig)
// Das Schema wird immer ausdrücklich angegeben, weil der Verbindungspool (pgbouncer) sonst einen
// zufälligen search_path von einer früheren Sitzung mitbringen kann.
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const S = (process.argv.find((a) => a.startsWith("--schema=")) || "").slice(9);
  if (!/^[a-z_]+$/.test(S)) { console.error("--schema=<name> fehlt oder ist ungültig"); process.exit(2); }
  const remove = process.argv.includes("remove");
  await p.$executeRawUnsafe(remove
    ? `ALTER TABLE "${S}"."ReaderPhoto" DROP COLUMN IF EXISTS "consentVersion"`
    : `ALTER TABLE "${S}"."ReaderPhoto" ADD COLUMN IF NOT EXISTS "consentVersion" TEXT`);
  const cols = await p.$queryRawUnsafe(`SELECT column_name FROM information_schema.columns WHERE table_schema=$1 AND table_name='ReaderPhoto' ORDER BY ordinal_position`, S);
  console.log(S, remove ? "remove" : "add", "->", cols.map((c) => c.column_name).join(", "));
  await p.$disconnect();
})();
