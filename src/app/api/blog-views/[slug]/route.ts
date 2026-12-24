import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { publishedWhere } from "@/lib/blog";

type Context = { params: Promise<{ slug: string }> };

export async function POST(_req: NextRequest, context: Context) {
  // Admin girişi varsa sayma
  const session = await getServerSession(authOptions);
  if (session) return NextResponse.json({ ok: true });

  const { slug } = await context.params;
  const post = await prisma.blogPost.findFirst({ where: { slug, ...publishedWhere() }, select: { id: true, updatedAt: true } });
  if (post) {
    // updatedAt bleibt erhalten, damit ein Aufruf nicht als inhaltliche Änderung gilt (Schema.org dateModified)
    await prisma.blogPost.update({ where: { id: post.id }, data: { views: { increment: 1 }, updatedAt: post.updatedAt } });
  }
  return NextResponse.json({ ok: true });
}
