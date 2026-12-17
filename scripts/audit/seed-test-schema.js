// Copies recipes + reader photos from the latest full backup into the isolated TEST schema (never touches public).
const fs = require("fs");
const path = require("path");
Object.assign(process.env, require("./.test-env.json"));
const { PrismaClient } = require("@prisma/client");
const p = new PrismaClient();
(async () => {
  const dir = path.join(__dirname, "../new-recipes");
  const f = fs.readdirSync(dir).filter((x) => x.startsWith("backup-overhaul-")).sort().pop();
  const b = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  await p.readerPhoto.deleteMany(); await p.recipe.deleteMany();
  const rows = b.recipes.map((r) => ({ ...r, createdAt: new Date(r.createdAt), updatedAt: new Date(r.updatedAt) }));
  await p.recipe.createMany({ data: rows });
  await p.readerPhoto.createMany({ data: b.readerPhotos.map((x) => ({ ...x, createdAt: new Date(x.createdAt) })) });
  await p.$executeRawUnsafe(`SELECT setval(pg_get_serial_sequence('"test"."Recipe"','id'), (SELECT MAX(id) FROM "test"."Recipe"))`);
  console.log("seeded", f, rows.length, "recipes into schema test");
  await p.$disconnect();
})();
