import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Felder, die der Client nicht mitschickt, bleiben unverändert (undefined = Prisma ignoriert sie).
const has = (o: Record<string, unknown>, k: string) => Object.prototype.hasOwnProperty.call(o, k);

// Leere Eingabe = unbekannt (null), niemals 0.
function optInt(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

type Context = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, context: Context) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const recipe = await prisma.recipe.findUnique({ where: { id: Number(id) } });
  if (!recipe) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(recipe);
}

export async function PUT(req: NextRequest, context: Context) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json();
  const recipe = await prisma.recipe.update({
    where: { id: Number(id) },
    data: {
      title: body.title,
      description: body.description,
      category: body.category,
      prepTime: Number(body.prepTime),
      cookTime: Number(body.cookTime),
      servings: Number(body.servings),
      difficulty: body.difficulty,
      imageUrl: body.imageUrl || null,
      ingredients: body.ingredients,
      steps: body.steps,
      story: body.story || null,
      tips: body.tips ?? null,
      faq: body.faq ?? null,
      bakeTime: has(body, "bakeTime") ? optInt(body.bakeTime) : undefined,
      chillTime: has(body, "chillTime") ? optInt(body.chillTime) : undefined,
      restTime: has(body, "restTime") ? optInt(body.restTime) : undefined,
      proofTime: has(body, "proofTime") ? optInt(body.proofTime) : undefined,
      marinateTime: has(body, "marinateTime") ? optInt(body.marinateTime) : undefined,
      freezeTime: has(body, "freezeTime") ? optInt(body.freezeTime) : undefined,
      totalTimeMinutes: has(body, "totalTimeMinutes") ? optInt(body.totalTimeMinutes) : undefined,
      timeNote: has(body, "timeNote") ? (body.timeNote?.toString().trim() || null) : undefined,
      timesReviewed: has(body, "timesReviewed") ? Boolean(body.timesReviewed) : undefined,
      timesEstimated: has(body, "timesEstimated") ? Boolean(body.timesEstimated) : undefined,
      servingsUnit: has(body, "servingsUnit") ? (body.servingsUnit === "Stück" ? "Stück" : null) : undefined,
      contentUpdatedAt: body.touchUpdated ? new Date() : undefined,
      published: body.published ?? false,
    },
  });
  revalidatePath(`/rezepte/${recipe.slug}`);
  revalidatePath("/rezepte");
  revalidatePath("/");
  return NextResponse.json(recipe);
}

export async function PATCH(req: NextRequest, context: Context) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json();
  const recipe = await prisma.recipe.update({
    where: { id: Number(id) },
    data: body,
  });
  revalidatePath(`/rezepte/${recipe.slug}`);
  revalidatePath("/rezepte");
  revalidatePath("/");
  return NextResponse.json(recipe);
}

export async function DELETE(_req: NextRequest, context: Context) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await prisma.recipe.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
