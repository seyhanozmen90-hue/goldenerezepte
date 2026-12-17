import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { RESERVED_SLUGS, slugifyDe } from "@/lib/blog";
import { revalidateBlog } from "@/lib/blogAdmin";

async function authed() { return !!(await getServerSession(authOptions)); }

export async function GET() {
  if (!(await authed())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const cats = await prisma.blogCategory.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { posts: true } } } });
  return NextResponse.json(cats);
}

export async function POST(req: NextRequest) {
  if (!(await authed())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  const name = String(b.name ?? "").trim();
  const slug = slugifyDe(String(b.slug || name));
  if (!name || !slug || RESERVED_SLUGS.has(slug)) return NextResponse.json({ error: "Name/Slug ungültig" }, { status: 400 });
  if (await prisma.blogCategory.findUnique({ where: { slug } })) return NextResponse.json({ error: "Slug existiert bereits" }, { status: 400 });
  const cat = await prisma.blogCategory.create({ data: { name, slug, description: String(b.description ?? "").trim() || null, sortOrder: Number(b.sortOrder) || 0 } });
  revalidateBlog();
  return NextResponse.json(cat);
}

export async function PUT(req: NextRequest) {
  if (!(await authed())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  const name = String(b.name ?? "").trim();
  if (!b.id || !name) return NextResponse.json({ error: "Ungültig" }, { status: 400 });
  const cat = await prisma.blogCategory.update({ where: { id: Number(b.id) }, data: { name, description: String(b.description ?? "").trim() || null, sortOrder: Number(b.sortOrder) || 0 } });
  revalidateBlog();
  return NextResponse.json(cat);
}

// Löscht nur die Kategorie; Artikel bleiben bestehen (categoryId wird leer).
export async function DELETE(req: NextRequest) {
  if (!(await authed())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json();
  await prisma.blogCategory.delete({ where: { id: Number(b.id) } }).catch(() => null);
  revalidateBlog();
  return NextResponse.json({ ok: true });
}
