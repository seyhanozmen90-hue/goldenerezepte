import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { prisma } from "@/lib/prisma";

// Wartende (nicht freigegebene) Fotos werden höchstens so lange gespeichert.
export const PENDING_MAX_DAYS = 90;

// Der IP-Hash wird nur für die Upload-Begrenzung (3 pro Stunde) gebraucht und danach entfernt.
export const IP_HASH_MAX_HOURS = 24;

// Nachrichten aus dem Kontaktformular werden höchstens so lange gespeichert.
export const CONTACT_MAX_DAYS = 90;

/**
 * Entfernt alle Metadaten (EXIF, GPS, XMP, IPTC) aus einem Foto. Die Drehung wird vorher in die
 * Pixel übernommen, damit das Bild gleich aussieht. Das Farbprofil bleibt erhalten.
 * Wirft einen Fehler, wenn das Bild nicht verarbeitet werden kann (dann wird nichts gespeichert).
 */
export async function stripMetadata(buf: Buffer, type: string): Promise<Buffer> {
  let img = sharp(buf, { failOn: "error" }).rotate().keepIccProfile();
  if (type === "image/jpeg") img = img.jpeg({ quality: 90, mozjpeg: true });
  else if (type === "image/png") img = img.png();
  else img = img.webp({ quality: 90 });
  return img.toBuffer();
}

/**
 * Räumt auf: entfernt IP-Hashes, die älter als IP_HASH_MAX_HOURS sind, und löscht wartende Fotos,
 * die älter als PENDING_MAX_DAYS sind (Datenbank und Bilddatei). Gibt die Zahl gelöschter Fotos zurück.
 */
export async function purgeExpiredPending(): Promise<number> {
  await prisma.readerPhoto.updateMany({
    where: { ipHash: { not: null }, createdAt: { lt: new Date(Date.now() - IP_HASH_MAX_HOURS * 3600_000) } },
    data: { ipHash: null },
  });
  await prisma.contactMessage.updateMany({
    where: { ipHash: { not: null }, createdAt: { lt: new Date(Date.now() - IP_HASH_MAX_HOURS * 3600_000) } },
    data: { ipHash: null },
  });
  await prisma.contactMessage.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - CONTACT_MAX_DAYS * 86400_000) } } });
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const cutoff = new Date(Date.now() - PENDING_MAX_DAYS * 86400_000);
  const old = await prisma.readerPhoto.findMany({ where: { status: "pending", createdAt: { lt: cutoff } }, select: { id: true, path: true } });
  if (!old.length) return 0;
  await supabase.storage.from("recipe-images").remove(old.map((p) => p.path));
  await prisma.readerPhoto.deleteMany({ where: { id: { in: old.map((p) => p.id) } } });
  return old.length;
}
