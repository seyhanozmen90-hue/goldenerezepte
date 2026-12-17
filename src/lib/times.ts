import { formatMinutes } from "./utils";

// Alle Zeitfelder eines Rezepts. Nur prepTime/cookTime/servings sind Pflicht; alles andere ist optional (null = unbekannt).
export type TimeFields = {
  prepTime: number;
  cookTime: number;
  servings?: number;
  bakeTime?: number | null;
  chillTime?: number | null;
  restTime?: number | null;
  proofTime?: number | null;
  marinateTime?: number | null;
  freezeTime?: number | null;
  totalTimeMinutes?: number | null;
  timeNote?: string | null;
  timesReviewed?: boolean | null;
  timesEstimated?: boolean | null;
  servingsUnit?: string | null;
};

const pos = (n: number | null | undefined): n is number => typeof n === "number" && n > 0;

export function activeMinutes(r: TimeFields): number {
  return (r.prepTime || 0) + (r.cookTime || 0) + (r.bakeTime || 0);
}

export function waitMinutes(r: TimeFields): number {
  return (r.chillTime || 0) + (r.restTime || 0) + (r.proofTime || 0) + (r.marinateTime || 0) + (r.freezeTime || 0);
}

// Gesamtzeit: manueller Wert hat Vorrang (z. B. bei parallel laufenden Zeiten), sonst Summe der erfassten Zeiten.
export function totalMinutes(r: TimeFields): number {
  if (pos(r.totalTimeMinutes)) return r.totalTimeMinutes;
  return activeMinutes(r) + waitMinutes(r);
}

// true, wenn die Gesamtzeit nicht exakt ist (Wartezeit nur als Text, z. B. "über Nacht").
export function isTotalApproximate(r: TimeFields): boolean {
  return !!r.timesEstimated || (!pos(r.totalTimeMinutes) && !!r.timeNote?.trim());
}

// Geschätzte Werte (timesEstimated) werden immer mit "ca." angezeigt, nie als geprüfte Zeit.
const est = (r: TimeFields, min: number) => (r.timesEstimated ? "ca. " : "") + formatMinutes(min);

// Kurzform für Karten und Listen: "25 Min." oder "25 Min. + Wartezeit".
export function cardTimeLabel(r: TimeFields): string | null {
  const total = totalMinutes(r);
  if (total <= 0 && !r.timeNote) return null;
  const base = formatMinutes(total);
  if (r.timesEstimated && total > 0) return `ca. ${base}`;
  if (isTotalApproximate(r)) return total > 0 ? `${base} + Wartezeit` : "Wartezeit beachten";
  return base;
}

// Lange Form für die Detailseite, z. B. "ca. 25 Min. aktive Zeit + über Nacht kühlen".
export function totalLabel(r: TimeFields): string | null {
  const total = totalMinutes(r);
  const note = r.timeNote?.trim();
  if (r.timesEstimated && total > 0) return `ca. ${formatMinutes(total)}${note ? ` (${note})` : ""}`;
  if (isTotalApproximate(r)) {
    const active = total > 0 ? `${formatMinutes(total)}` : "";
    return `${active ? `ca. ${active} + ` : ""}${note}`;
  }
  return total > 0 ? formatMinutes(total) : null;
}

export type TimeRow = { icon: string; label: string; value: string };

export function timeRows(r: TimeFields, category: string): TimeRow[] {
  const rows: TimeRow[] = [];
  if (pos(r.prepTime)) rows.push({ icon: "🔪", label: "Vorbereitung", value: formatMinutes(r.prepTime) });
  if (pos(r.cookTime)) rows.push({ icon: "⏱", label: category === "Backen" && !pos(r.bakeTime) ? "Koch-/Backzeit" : "Garzeit", value: formatMinutes(r.cookTime) });
  if (pos(r.bakeTime)) rows.push({ icon: "🔥", label: "Backzeit", value: est(r, r.bakeTime) });
  if (pos(r.proofTime)) rows.push({ icon: "🍞", label: "Gehzeit", value: est(r, r.proofTime) });
  if (pos(r.marinateTime)) rows.push({ icon: "🧂", label: "Marinierzeit", value: est(r, r.marinateTime) });
  if (pos(r.chillTime)) rows.push({ icon: "❄️", label: "Kühlzeit", value: est(r, r.chillTime) });
  if (pos(r.restTime)) rows.push({ icon: "⏳", label: "Ruhe-/Abkühlzeit", value: est(r, r.restTime) });
  if (pos(r.freezeTime)) rows.push({ icon: "🧊", label: "Gefrierzeit", value: est(r, r.freezeTime) });
  const total = totalLabel(r);
  if (total && (rows.length > 1 || isTotalApproximate(r))) rows.push({ icon: "🕒", label: "Gesamtzeit", value: total });
  return rows;
}

export function servingsLabel(r: TimeFields): string | null {
  if (!r.servings || r.servings <= 0) return null;
  return `${r.servings} ${r.servingsUnit === "Stück" ? "Stück" : "Portionen"}`;
}

// ISO-8601-Dauer für das Recipe-Schema.
export const iso = (min: number) => `PT${Math.floor(min / 60) ? `${Math.floor(min / 60)}H` : ""}${min % 60 ? `${min % 60}M` : Math.floor(min / 60) ? "" : "0M"}`;

// Schema-Werte, die zur sichtbaren Angabe passen. Geschätzte Gesamtzeiten stehen dort als Dauer, sichtbar mit "ca."; ohne Zahl (nur Textnotiz) fehlt totalTime.
export function schemaTimes(r: TimeFields): Record<string, string> {
  const out: Record<string, string> = {};
  if (pos(r.prepTime)) out.prepTime = iso(r.prepTime);
  const cook = (r.cookTime || 0) + (r.bakeTime || 0);
  if (cook > 0) out.cookTime = iso(cook);
  const total = totalMinutes(r);
  if (total > 0 && (r.timesEstimated || !isTotalApproximate(r))) out.totalTime = iso(total);
  return out;
}
