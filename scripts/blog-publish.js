// Veröffentlicht genau einen Küchenwissen-Entwurf.  node --env-file=.env scripts/blog-publish.js <slug> [--check]
const { PrismaClient } = require("@prisma/client");
const slug = process.argv[2];
const check = process.argv.includes("--check");
const prisma = new PrismaClient();

(async () => {
  const post = await prisma.blogPost.findUnique({
    where: { slug: slug || "" },
    select: { id: true, slug: true, title: true, status: true, excerpt: true, content: true, imageUrl: true },
  });
  if (!post) throw new Error("Kein Artikel mit diesem Slug: " + slug);
  if (post.status === "published") return console.log("bereits veröffentlicht:", post.slug);
  if (post.excerpt.length < 40 || post.content.length < 400 || !post.imageUrl) throw new Error("Entwurf ist unvollständig");
  if (check) return console.log("bereit:", post.slug, "|", post.title);
  await prisma.blogPost.update({ where: { id: post.id }, data: { status: "published", publishedAt: new Date() }, select: { id: true } });
  console.log("veröffentlicht:", post.slug);
})()
  .catch((e) => { console.error("FEHLER:", e.message); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
