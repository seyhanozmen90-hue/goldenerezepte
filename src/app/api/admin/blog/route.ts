import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { normalize, revalidateBlog } from "@/lib/blogAdmin";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" }, include: { category: true } });
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { errors, data } = await normalize(await req.json());
  if (errors.length) return NextResponse.json({ error: errors.join("; ") }, { status: 400 });
  const post = await prisma.blogPost.create({ data });
  revalidateBlog(post.slug);
  return NextResponse.json(post);
}
