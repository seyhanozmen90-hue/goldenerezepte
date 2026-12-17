import { NextRequest, NextResponse } from "next/server";
import { purgeExpiredPending } from "@/lib/readerPhotos";

// Täglich von Vercel Cron aufgerufen (siehe vercel.json). Erfordert die Umgebungsvariable CRON_SECRET.
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const removed = await purgeExpiredPending();
  return NextResponse.json({ ok: true, removed });
}
