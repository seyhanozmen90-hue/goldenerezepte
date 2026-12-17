import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalize, revalidateBlog } from "@/lib/blogAdmin";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const post = await prisma.blogPost.findUnique({ where: { id: Number(id) } });
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(post);
}

export async function PUT(req: NextRequest, ctx: Ctx) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const existing = await prisma.blogPost.findUnique({ where: { id: Number(id) } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const { errors, data } = await normalize(await req.json(), existing.id);
  if (errors.length) return NextResponse.json({ error: errors.join("; ") }, { status: 400 });
  // Bereits veröffentlichte Artikel behalten ihr ursprüngliches Datum, wenn keines mitgeschickt wurde.
  if (existing.publishedAt && data.status === "published" && !data.publishedAt) data.publishedAt = existing.publishedAt;
  const post = await prisma.blogPost.update({ where: { id: existing.id }, data });
  revalidateBlog(post.slug);
  if (existing.slug !== post.slug) revalidateBlog(existing.slug);
  return NextResponse.json(post);
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const existing = await prisma.blogPost.findUnique({ where: { id: Number(id) } });
  if (!existing) return NextResponse.json({ ok: true });
  await prisma.blogPost.delete({ where: { id: existing.id } });
  revalidateBlog(existing.slug);
  return NextResponse.json({ ok: true });
}
