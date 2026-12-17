import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import NavBar from "@/components/NavBar";
import ArticleView from "@/components/ArticleView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Vorschau", robots: { index: false, follow: false } };

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/admin");
  const { id } = await params;
  const post = await prisma.blogPost.findUnique({ where: { id: Number(id) }, include: { category: true } });
  if (!post) notFound();
  return (
    <>
      <NavBar />
      <ArticleView post={post} preview />
    </>
  );
}
