"use client";
import { useState } from "react";
import { scaleLine } from "@/lib/scale";

export type IngredientLine = { text: string; heading: boolean };

// Zutatenliste mit abhakbaren Zeilen und Portionsrechner. Der Stand wird nur im Browser gehalten.
export default function RecipeIngredients({
  lines,
  baseServings,
  category,
  unit = "Portionen",
}: {
  lines: IngredientLine[];
  baseServings: number;
  category: string;
  unit?: "Portionen" | "Stück";
}) {
  const [servings, setServings] = useState(baseServings);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const canScale = baseServings > 0;
  const factor = canScale ? servings / baseServings : 1;
  const max = Math.max(baseServings * 4, 12);

  const toggle = (i: number) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      return next;
    });

  return (
    <div className="ingredients-block">
      {canScale && (
        <div className="servings-control no-print" role="group" aria-label={`${unit} anpassen`}>
          <button type="button" onClick={() => setServings((s) => Math.max(1, s - 1))} aria-label={unit === "Stück" ? "Ein Stück weniger" : "Eine Portion weniger"} disabled={servings <= 1}>−</button>
          <span aria-live="polite"><strong>{servings}</strong> {unit === "Stück" ? "Stück" : servings === 1 ? "Portion" : "Portionen"}</span>
          <button type="button" onClick={() => setServings((s) => Math.min(max, s + 1))} aria-label={unit === "Stück" ? "Ein Stück mehr" : "Eine Portion mehr"} disabled={servings >= max}>+</button>
          {servings !== baseServings && (
            <button type="button" className="servings-reset" onClick={() => setServings(baseServings)}>Zurücksetzen</button>
          )}
        </div>
      )}

      <ul className="ingredients-list ingredients-check">
        {lines.map((l, i) =>
          l.heading ? (
            <li key={i} className="ingredient-heading">{l.text.replace(/:$/, "")}</li>
          ) : (
            <li key={i} className={checked.has(i) ? "is-checked" : undefined}>
              <label>
                <input type="checkbox" checked={checked.has(i)} onChange={() => toggle(i)} />
                <span>{scaleLine(l.text, factor)}</span>
              </label>
            </li>
          )
        )}
      </ul>

      {factor !== 1 && (
        <p className="scale-note no-print">
          Mengen wie „Prise“, „nach Geschmack“ oder „Saft von 1 Limette“ bitte nach Gefühl anpassen.
          {(category === "Backen" || category === "Desserts") && " Bei Backwaren außerdem Form und Backzeit anpassen."}
        </p>
      )}
    </div>
  );
}
