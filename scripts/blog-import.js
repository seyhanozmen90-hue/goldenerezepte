// Importiert die Küchenwissen-Artikelpakete (Artikel.md, SEO.txt, Titelbild.webp) als ENTWÜRFE.
//   node --env-file=.env scripts/blog-import.js <ordner> [--dry]
// Bereits vorhandene Slugs werden übersprungen. --publish-test veröffentlicht NUR im Testschema (zum Prüfen).
const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");
const { PrismaClient } = require("@prisma/client");

const root = process.argv[2];
const dry = process.argv.includes("--dry");
const publishTest = process.argv.includes("--publish-test");
if (publishTest && !/[?&]schema=test(&|$)/.test(process.env.DATABASE_URL || "")) throw new Error("--publish-test nur im Testschema");

const prisma = new PrismaClient();
const read = (f) => fs.readFileSync(f, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
const catSlug = (s) => s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function parseSeo(text) {
  const out = {};
  for (const block of text.split(/\n\s*\n/)) {
    const [head, ...rest] = block.trim().split("\n");
    if (rest.length) out[head.replace(/\s*\(.*$/, "").trim()] = rest.join(" ").trim();
  }
  return out;
}

function parseArticle(md) {
  const lines = md.trim().split("\n");
  if (lines[0].startsWith("# ")) lines.shift(); // Titel steht in einem eigenen Feld
  const start = lines.findIndex((l) => /^##\s+Quellen/.test(l));
  if (start < 0) throw new Error("Quellenabschnitt fehlt");
  const sources = [];
  let i = start + 1;
  for (; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const m = lines[i].match(/^\d+\.\s+(.+?):?\s*\[(.+)\]\((https?:\/\/[^)\s]+)\)\s*$/);
    if (!m) break;
    sources.push({ label: `${m[1].replace(/:$/, "")}: ${m[2]}`, url: m[3] });
  }
  if (!sources.length) throw new Error("Keine Quellen gelesen");
  const content = [...lines.slice(0, start), ...lines.slice(i)].join("\n").trim() + "\n";
  return { content, sources };
}

(async () => {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  const dirs = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
  for (const name of dirs) {
    const dir = path.join(root, name);
    const seo = parseSeo(read(path.join(dir, "SEO.txt")));
    const { content, sources } = parseArticle(read(path.join(dir, "Artikel.md")));
    const slug = seo["VORGESCHLAGENER SLUG"];
    const required = ["ARTIKELTITEL", "SEO-TITEL", "META-DESCRIPTION", "VORGESCHLAGENER SLUG", "KATEGORIE", "BILD-ALT-TEXT"];
    const missing = required.filter((k) => !seo[k]);
    if (missing.length) throw new Error(`${name}: SEO.txt ohne ${missing.join(", ")}`);

    const linked = [...new Set([...content.matchAll(/goldene-rezepte\.com\/rezepte\/([a-z0-9-]+)/g)].map((m) => m[1]))];
    const recipes = linked.length ? await prisma.recipe.findMany({ where: { slug: { in: linked }, published: true }, select: { id: true, slug: true } }) : [];
    const image = fs.readFileSync(path.join(dir, "Titelbild.webp"));

    console.log(`${name} | ${seo.KATEGORIE} | Quellen ${sources.length} | Rezeptlinks ${recipes.length}/${linked.length} | ${content.length} Zeichen | Bild ${Math.round(image.length / 1024)} KB`);
    if (dry) continue;
    if (await prisma.blogPost.findUnique({ where: { slug } })) { console.log("  übersprungen, Slug existiert"); continue; }

    const category = await prisma.blogCategory.upsert({
      where: { slug: catSlug(seo.KATEGORIE) },
      update: {},
      create: { slug: catSlug(seo.KATEGORIE), name: seo.KATEGORIE },
    });

    const file = `blog-${slug}.webp`;
    const up = await supabase.storage.from("recipe-images").upload(file, image, { contentType: "image/webp", upsert: true });
    if (up.error) throw up.error;
    const imageUrl = supabase.storage.from("recipe-images").getPublicUrl(file).data.publicUrl;

    const post = await prisma.blogPost.create({
      data: {
        slug,
        title: seo.ARTIKELTITEL,
        excerpt: seo["META-DESCRIPTION"],
        content,
        imageUrl,
        imageAlt: seo["BILD-ALT-TEXT"],
        categoryId: category.id,
        seoTitle: seo["SEO-TITEL"],
        metaDescription: seo["META-DESCRIPTION"],
        sources: JSON.stringify(sources),
        relatedRecipes: recipes.length ? JSON.stringify(recipes.map((r) => r.id)) : null,
        status: publishTest ? "published" : "draft",
        publishedAt: publishTest ? new Date(Date.now() - 60000) : null,
      },
    });
    console.log(`  angelegt #${post.id} /kuechenwissen/${post.slug} (${post.status})`);
  }
})()
  .catch((e) => { console.error("FEHLER:", e.message || e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
