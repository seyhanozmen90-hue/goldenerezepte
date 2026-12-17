"use client";

export default function RecipeActions() {
  return (
    <div className="recipe-actions no-print">
      <a href="#zutaten" className="btn btn-primary">Zum Rezept</a>
      <button type="button" className="btn btn-outline" onClick={() => window.print()}>Drucken</button>
    </div>
  );
}
