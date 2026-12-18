import { createHmac } from "crypto";
import type { NextRequest } from "next/server";

/**
 * Pseudonym der IP-Adresse (HMAC-SHA-256 mit geheimem Schlüssel, auf 24 Zeichen gekürzt).
 * Nur für die Missbrauchsbegrenzung (Upload- und Formularlimits); wird nach 24 Stunden gelöscht.
 * Kein Anonym: mit dem Schlüssel lässt sich der Wert einer IP-Adresse zuordnen.
 */
export function ipPseudonym(req: NextRequest): string {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  return createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "").update(ip).digest("hex").slice(0, 24);
}
