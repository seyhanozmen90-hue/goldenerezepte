import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ipPseudonym } from "@/lib/privacy";
import { purgeExpiredPending } from "@/lib/readerPhotos";

const PER_HOUR = 3;
const MAX_OPEN = 200;
const MIN_FILL_MS = 3000;

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  if (!form) return fail("Ungültige Anfrage.");

  // Honeypot: echte Besucher sehen und füllen dieses Feld nie. Bots bekommen eine scheinbar erfolgreiche Antwort.
  if (String(form.get("website") ?? "") !== "") return NextResponse.json({ ok: true });

  // Zeitfalle: Das Formular muss mindestens ein paar Sekunden offen gewesen sein.
  const opened = Number(form.get("t"));
  if (!Number.isFinite(opened) || Date.now() - opened < MIN_FILL_MS) {
    return fail("Bitte nimm dir einen Moment Zeit und sende das Formular dann noch einmal ab.");
  }

  const name = String(form.get("name") ?? "").trim().slice(0, 80) || null;
  const email = String(form.get("email") ?? "").trim().slice(0, 200);
  const message = String(form.get("message") ?? "").trim().slice(0, 3000);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("Bitte gib eine gültige E-Mail-Adresse an, damit ich dir antworten kann.");
  if (message.length < 10) return fail("Bitte schreib mir ein paar Worte mehr (mindestens 10 Zeichen).");
  if ((message.match(/https?:\/\/|www\./gi) ?? []).length > 2) return fail("Bitte füge höchstens zwei Links in deine Nachricht ein.");

  // Aufräumen: alte Nachrichten und IP-Pseudonyme.
  await purgeExpiredPending().catch(() => 0);

  const ipHash = ipPseudonym(req);
  const [recent, open] = await Promise.all([
    prisma.contactMessage.count({ where: { ipHash, createdAt: { gt: new Date(Date.now() - 3600_000) } } }),
    prisma.contactMessage.count({ where: { handled: false } }),
  ]);
  if (recent >= PER_HOUR) return fail("Du hast gerade schon mehrere Nachrichten geschickt. Bitte versuche es später noch einmal.", 429);
  if (open >= MAX_OPEN) return fail("Das Formular ist gerade überlastet. Bitte schreib mir stattdessen eine E-Mail.", 429);

  await prisma.contactMessage.create({ data: { name, email, message, ipHash } });
  return NextResponse.json({ ok: true });
}
