import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";

// Felder, die der Client nicht mitschickt, bleiben unverändert (undefined = Prisma ignoriert sie).
const has = (o: Record<string, unknown>, k: string) => Object.prototype.hasOwnProperty.call(o, k);

// Leere Eingabe = unbekannt (null), niemals 0.
function optInt(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

export async function GET() {
  const recipes = await prisma.recipe.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(recipes, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const slug = slugify(body.title);

  const recipe = await prisma.recipe.create({
    data: {
      slug,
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
  revalidatePath("/rezepte");
  revalidatePath("/");
  return NextResponse.json(recipe);
}
