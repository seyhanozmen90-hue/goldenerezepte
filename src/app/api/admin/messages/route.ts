import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { purgeExpiredPending } from "@/lib/readerPhotos";

async function authorized() {
  return !!(await getServerSession(authOptions));
}

export async function GET() {
  if (!(await authorized())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await purgeExpiredPending().catch(() => 0);
  const rows = await prisma.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 200 });
  return NextResponse.json(rows.map((m) => ({ ...m, ipHash: undefined })));
}

export async function PATCH(req: NextRequest) {
  if (!(await authorized())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, handled } = (await req.json().catch(() => ({}))) as { id?: number; handled?: boolean };
  if (!Number.isInteger(id) || typeof handled !== "boolean") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  await prisma.contactMessage.update({ where: { id }, data: { handled } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!(await authorized())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = (await req.json().catch(() => ({}))) as { id?: number };
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  await prisma.contactMessage.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
