// Legt die Tabelle ContactMessage an (nur additiv) und aktiviert Row Level Security.
//   node --env-file=.env scripts/audit/db-add-contact-table.js --schema=public    (live)
//   node scripts/audit/with-test-env.js node scripts/audit/db-add-contact-table.js --schema=test
//   ... remove   (rückgängig: löscht die Tabelle ContactMessage)
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const S = (process.argv.find((a) => a.startsWith("--schema=")) || "").slice(9);
  if (!/^[a-z_]+$/.test(S)) { console.error("--schema=<name> fehlt oder ist ungültig"); process.exit(2); }
  if (process.argv.includes("remove")) {
    await p.$executeRawUnsafe(`DROP TABLE IF EXISTS "${S}"."ContactMessage"`);
    console.log(S, "ContactMessage entfernt");
  } else {
    await p.$executeRawUnsafe(`CREATE TABLE IF NOT EXISTS "${S}"."ContactMessage" (
      "id" SERIAL PRIMARY KEY, "name" TEXT, "email" TEXT NOT NULL, "message" TEXT NOT NULL,
      "handled" BOOLEAN NOT NULL DEFAULT false, "ipHash" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP)`);
    await p.$executeRawUnsafe(`CREATE INDEX IF NOT EXISTS "ContactMessage_handled_createdAt_idx" ON "${S}"."ContactMessage" ("handled","createdAt")`);
    await p.$executeRawUnsafe(`ALTER TABLE "${S}"."ContactMessage" ENABLE ROW LEVEL SECURITY`);
    const r = await p.$queryRawUnsafe(`SELECT c.relrowsecurity rls FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname=$1 AND c.relname='ContactMessage'`, S);
    console.log(S, "ContactMessage angelegt, RLS:", r[0] && r[0].rls);
  }
  await p.$disconnect();
})();
