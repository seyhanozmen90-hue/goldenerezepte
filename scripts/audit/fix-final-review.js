// Letzte Korrekturrunde (Dezember 2026): Zeitwidersprüche in Texten und Zeitfeldern, Entwürfe ergänzen.
// Nutzung: node --env-file=.env scripts/audit/fix-final-review.js [--apply]
// Ohne --apply wird nur geprüft (Dry-Run). Mit --apply wird zuerst ein Voll-Backup geschrieben.
// Jede Textersetzung bricht ab, wenn der erwartete alte Text nicht exakt vorhanden ist.
const fs = require("fs");
const path = require("path");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const APPLY = process.argv.includes("--apply");
const j = (s) => JSON.parse(s || "[]");

// ---- Änderungsliste -------------------------------------------------------------
// text: { desc|story: [alt, neu] } | step/tip: [index, alt, neu] | faq: [index, neu-Antwort]
const EDITS = [
  { id: 5, why: "Gefrierzeiten in Schritten, Tipps und FAQ vereinheitlicht (über Nacht + 1 Std. nach dem Belegen); Haltbarkeit vereinheitlicht",
    story: [["halten sie sich im Gefrierfach mehrere Wochen.", "halten sie sich im Gefrierfach etwa zwei Wochen."]],
    tip: [[0, "Die Eiscreme-Masse vor dem Füllen etwa 2 Stunden anfrieren lassen, damit sie streichfähig, aber nicht flüssig ist.", "Die Eiscreme-Masse über Nacht (mindestens 8 Stunden) fest werden lassen und vor dem Füllen einige Minuten antauen lassen, damit sie streichfähig, aber nicht flüssig ist."],
          [1, "Die fertigen Sandwiches einzeln in Frischhaltefolie wickeln und mindestens 4 Stunden einfrieren.", "Die fertigen Sandwiches einzeln in Frischhaltefolie wickeln. Nach dem Belegen brauchen sie mindestens 1 Stunde im Gefrierfach, für den Vorrat gern länger."],
          [10, "füllt sie in eine Form und friert sie einige Stunden durch.", "füllt sie in eine Form und friert sie über Nacht durch."]],
    faq: [[5, "Die Masse braucht mindestens 8 Stunden, am besten über Nacht, bis sie fest ist. Nach dem Belegen kommen die Sandwiches noch einmal für 1 Stunde ins Gefrierfach."]] },
  { id: 22, why: "Kühlzeit im Schritt (3 Std.) widersprach Tipp und Zeitfeld (4 Std.)",
    step: [[13, "mindestens 3 Stunden", "mindestens 4 Stunden"]] },
  { id: 29, why: "Kühlzeit im Schritt (4 Std.) widersprach Tipp und Zeitfeld (6 Std.); optionales Zwischenkühlen klar als Zusatzzeit gekennzeichnet",
    step: [[8, "mindestens 4 Stunden, am besten über Nacht", "mindestens 6 Stunden, am besten über Nacht"]],
    tip: [[1, "Jede Schicht kurz anfrieren oder kühlen, bevor die nächste daraufkommt – so bleiben die Farben getrennt.", "Optional: Jede Schicht etwa 10 Minuten anfrieren oder kühlen, bevor die nächste daraufkommt – so bleiben die Farben getrennt (Zusatzzeit, nicht in der Gesamtzeit enthalten)."]] },
  { id: 287, why: "Marinierzeit vereinheitlicht (mind. 2 Std., besser über Nacht); langsame Garmethode als Zusatzzeit abgegrenzt",
    step: [[4, "mehrere Stunden, am besten über Nacht", "mindestens 2 Stunden, am besten über Nacht"]],
    tip: [[0, "Für besonders zarte Rippchen zuerst abgedeckt bei 150–160 °C etwa 2 bis 3 Stunden garen, dann mit Glasur bei 200 °C karamellisieren.", "Alternative Garmethode (zusätzliche Zeit, nicht in der Gesamtzeit enthalten): Für besonders zarte Rippchen zuerst abgedeckt bei 150–160 °C etwa 2 bis 3 Stunden garen, dann mit Glasur bei 200 °C ca. 15–20 Minuten karamellisieren."]],
    faq: [[1, "Die 50 Minuten bei 200 °C im Rezept gelten für die Standardmethode und reichen bei dünneren Rippchen. Wer sehr zartes Fleisch möchte, gart alternativ zuerst abgedeckt bei niedriger Temperatur (ca. 2 bis 3 Stunden) und glasiert am Ende bei hoher Hitze. Diese Zeit kommt zusätzlich dazu."]],
    fields: { marinateTime: 120, timeNote: "besser über Nacht marinieren", timesEstimated: true, timesReviewed: true } },
  { id: 302, why: "Text versprach 15 Minuten, Zeitfelder ergeben 25 Minuten",
    desc: [["Schnelles Feierabendgericht in 15 Minuten:", "Schnelles Feierabendgericht in etwa 25 Minuten:"]],
    story: [["die in 15 Minuten auf dem Tisch stehen", "die in etwa 25 Minuten auf dem Tisch stehen"]] },
  { id: 105, why: "Text versprach 20 Minuten, Zeitfelder ergeben 35 Minuten", desc: [["in nur etwa 20 Minuten servierfertig", "in etwa 35 Minuten servierfertig"]] },
  { id: 38, why: "Text versprach 30 Minuten, Zeitfelder ergeben 50 Minuten", story: [["in rund 30 Minuten fertig", "in rund 50 Minuten fertig"]] },
  { id: 254, why: "Soße zieht parallel zum Braten der Patties: Ziehzeit nicht zusätzlich addieren (Beschreibung: 25 Minuten)",
    fields: { chillTime: null, timesEstimated: false, timesReviewed: true } },
  { id: 266, why: "Text nannte 50 Minuten, mit 10 Minuten Abkühlen in der Form sind es 60 Minuten", desc: [["ist in etwa 50 Minuten fertig", "ist in etwa 60 Minuten fertig"]] },
  { id: 303, why: "Text versprach 30 Minuten, Zeitfelder ergeben 40 Minuten", story: [["in etwa 30 Minuten fertig", "in etwa 40 Minuten fertig"]] },
  { id: 311, why: "Text versprach 30 Minuten, Zeitfelder ergeben 40 Minuten", story: [["in etwa 30 Minuten fertig", "in etwa 40 Minuten fertig"]] },
  { id: 261, why: "Kochzeit 30 Minuten war falsch (Rezept wird nicht gekocht) und doppelte die Ziehzeit", fields: { cookTime: 0, timesReviewed: true } },
  { id: 273, why: "Kochzeit 30 Minuten war falsch (Dessert ohne Backen/Kochen) und doppelte die Kühlzeit", fields: { cookTime: 0, timesReviewed: true } },
  { id: 274, why: "Text nannte 40 Minuten, Zeitfelder ergeben 50 Minuten", desc: [["in rund 40 Minuten fertig", "in rund 50 Minuten fertig"]] },
  { id: 237, why: "Text nannte 20 Minuten, Zeitfelder ergeben 30 Minuten", desc: [["In der Pfanne in etwa 20 Minuten fertig", "In der Pfanne in etwa 30 Minuten fertig"]] },
  { id: 123, why: "Text nannte 20 Minuten, Zeitfelder ergeben 30 Minuten", desc: [["in nur 20 Minuten auf dem Tisch", "in etwa 30 Minuten auf dem Tisch"]] },
  { id: 153, why: "Durchziehen ist optional (Schritt: sofort servieren möglich) und wird nicht in die Gesamtzeit gerechnet",
    tip: [[0, "Den Salat mindestens 1 Stunde durchziehen lassen, dann verbinden sich die Aromen.", "Optional: Den Salat vor dem Servieren 1 Stunde durchziehen lassen, dann verbinden sich die Aromen (nicht in der Gesamtzeit enthalten)."]],
    fields: { chillTime: null, timeNote: "optional 1 Std. durchziehen lassen", timesEstimated: false, timesReviewed: true } },
  { id: 241, why: "Teig quillt parallel zum Gemüseschneiden: Ruhezeit nicht zusätzlich addieren (Beschreibung: 45 Minuten)",
    fields: { restTime: null, timesEstimated: false, timesReviewed: true } },
  { id: 238, why: "Text nannte 45 Minuten, Zeitfelder ergeben 50 Minuten", desc: [["in rund 45 Minuten fertig", "in rund 50 Minuten fertig"]] },
  { id: 52, why: "Tipp (6 Std.) widersprach Schritt und Zeitfeld (mind. 12 Std.)", tip: [[2, "Mindestens 6 Stunden, besser über Nacht, kühlen.", "Mindestens 12 Stunden, besser über Nacht, abtropfen und kühlen."]] },
  { id: 204, why: "Kühlzeit im Schritt (2–3 Std.) widersprach Tipp, FAQ und Zeitfeld (4 Std.)", step: [[5, "Mindestens 2–3 Stunden, idealerweise über Nacht, kühlen.", "Mindestens 4 Stunden, idealerweise über Nacht, kühlen."]] },
  { id: 77, why: "Kühlzeit im Schritt (1–2 Std.) widersprach Tipp und Zeitfeld (4 Std.)", step: [[9, "anschließend 1 bis 2 Stunden im Kühlschrank", "anschließend mindestens 4 Stunden im Kühlschrank"]] },
  { id: 124, why: "Tipp (2 Std.) widersprach Schritt und Zeitfeld (mind. 4 Std.)", tip: [[1, "Die Masse mindestens 2 Stunden kühlen", "Die Masse mindestens 4 Stunden kühlen"]] },
  // Entwürfe: bleiben unveröffentlicht
  { id: 160, why: "Entwurf: Zeitfeld Kühlzeit entfernt (Kühlen steht nur im Tipp), Beschreibung ergänzt",
    desc: [["perfekt als Snack, Abendessen oder für Gäste.", "perfekt als Snack, Abendessen oder für Gäste. Aus fertigem Pizzateig, Hackfleisch, Zwiebeln und Käse, in etwa einer Stunde gebacken."]],
    fields: { chillTime: null, timesReviewed: true, timesEstimated: false } },
  { id: 167, why: "Entwurf: Beschreibung ergänzt", desc: [["perfekt geschnittene Röllchen.", "perfekt geschnittene Röllchen. Hackfleisch-Schnecken aus Pizzateig mit Zwiebeln und Knoblauch, in etwa einer Stunde vom Blech."]] },
  { id: 1, why: "Entwurf: Hazırlık süresi, Porsiyon, Zorluk und Wissenswertes/Tipps/FAQ ergänzt (aus Zutaten und Schritten abgeleitet)",
    fields: { prepTime: 40, cookTime: 0, servings: 12, difficulty: "Einfach", timeNote: "besser über Nacht durchziehen lassen", timesEstimated: true, timesReviewed: true },
    setStory: "Tiramisu wird meist mit Norditalien in Verbindung gebracht, der Name bedeutet übersetzt „zieh mich hoch“. Klassisch kommt es mit Mascarpone, Ei und Espresso auf den Tisch. Diese Variante verzichtet auf Kaffee und Ei und setzt stattdessen auf Erdbeeren und Raffaello – das Ergebnis ist ein fruchtiges Löffeldessert ohne Backen.\n\nDie Creme besteht aus Mascarpone, Quark und Schlagsahne. Der Quark macht sie leichter und etwas frischer als eine reine Mascarpone-Creme, die Kokosflocken und die gehackten Raffaello bringen Aroma und Biss. Weil die Creme in zwei Hälften geteilt wird, eine mit Erdbeerstücken und Raffaello, eine mit Erdbeerpüree, entsteht im Anschnitt ein schönes Muster.\n\nDas Dessert muss gut durchkühlen: Die Löffelbiskuits nehmen Feuchtigkeit aus Creme und Püree auf und werden weich, die Schichten werden schnittfest. Deshalb am besten schon am Vortag zubereiten.",
    setTips: ["Löffelbiskuits nur kurz in Milch oder Erdbeersaft tauchen, sonst weichen sie durch und die Schichten werden matschig.", "Die Sahne gut gekühlt aufschlagen, dann wird sie fester und die Creme bleibt luftig.", "Reife, aromatische Erdbeeren verwenden; unreife Früchte schmecken in der Creme kaum.", "Das Erdbeerpüree nicht zu fein pürieren, kleine Fruchtstücke geben Biss.", "Einige Raffaello und Erdbeeren für die Dekoration zurücklegen und erst kurz vor dem Servieren auflegen.", "Die Sahne vorsichtig unterheben statt zu rühren, damit die Creme luftig bleibt.", "Mindestens 4–5 Stunden, besser über Nacht im Kühlschrank durchziehen lassen.", "Zum Portionieren einen Löffel oder ein in heißes Wasser getauchtes Messer verwenden."],
    setFaq: [{ q: "Kann ich das Tiramisu am Vortag zubereiten?", a: "Ja, das ist sogar empfehlenswert. Über Nacht zieht es gut durch und lässt sich dann sauber schneiden. Die Dekoration erst kurz vor dem Servieren auflegen." }, { q: "Kann ich tiefgekühlte Erdbeeren nehmen?", a: "Ja, vorher vollständig auftauen und gut abtropfen lassen, damit die Creme nicht wässrig wird. Frische Erdbeeren schmecken aber aromatischer." }, { q: "Ist das Dessert für Kinder geeignet?", a: "Ja, es enthält weder Alkohol noch Kaffee, wenn die Biskuits in Milch oder Erdbeersaft getränkt werden." }, { q: "Wie lange hält sich das Tiramisu?", a: "Abgedeckt im Kühlschrank 2 bis 3 Tage. Mit der Zeit werden die Erdbeeren weich und geben Saft ab." }, { q: "Kann ich den Quark durch Mascarpone ersetzen?", a: "Ja, dann wird die Creme noch cremiger und schwerer. Mit Quark ist sie leichter und frischer." }, { q: "Kann ich das Tiramisu einfrieren?", a: "Das ist nicht empfehlenswert, weil Creme und Erdbeeren beim Auftauen Wasser verlieren." }] },
  { id: 136, why: "Entwurf: Wissenswertes, Tipps und FAQ ergänzt (Zutaten und Schritte waren vollständig)",
    addStory: "\n\nFudge stammt ursprünglich aus den USA und wird dort traditionell aus Zucker, Butter und Milch gekocht. Diese Variante kommt ohne Zuckerthermometer aus: Gezuckerte Kondensmilch und weiße Schokolade sorgen dafür, dass die Masse beim Abkühlen von selbst fest wird.\n\nDas Fudge ist sehr süß und deshalb in kleinen Würfeln am besten. In einer Dose, mit Backpapier zwischen den Lagen, lässt es sich gut verschenken.",
    addTips: ["Mit einem scharfen, kurz in heißes Wasser getauchten Messer schneiden, dann bleiben die Kanten sauber.", "Die Karamellcreme nur leicht erwärmen, damit sie sich gut verteilen lässt und nicht in die Schokolade einsinkt.", "Eine gute weiße Schokolade mit hohem Kakaobutteranteil verwenden, sie schmilzt gleichmäßiger.", "Für Geschenke die Würfel in einer Dose mit Backpapier zwischen den Lagen verpacken."],
    addFaq: [{ q: "Brauche ich ein Zuckerthermometer?", a: "Nein. Die Masse wird nur bei niedriger Hitze geschmolzen und wird durch das Kühlen fest." }, { q: "Kann ich dunkle Schokolade verwenden?", a: "Ja, dann wird das Fudge weniger süß. Die Karamellwirbel bleiben trotzdem sichtbar." }, { q: "Warum wird die Schokolade körnig?", a: "Meist war die Hitze zu hoch. Die Schokolade bei niedriger Hitze schmelzen und nicht kochen lassen." }, { q: "Kann ich das Fudge einfrieren?", a: "Ja, in Stücken zwischen Backpapier bis zu 2 Monate. Im Kühlschrank auftauen lassen." }] },
];

(async () => {
  const ids = EDITS.map((e) => e.id);
  const rows = await prisma.recipe.findMany({ where: { id: { in: ids } } });
  const R = new Map(rows.map((r) => [r.id, r]));
  const plan = [];
  for (const e of EDITS) {
    const r = R.get(e.id);
    if (!r) throw new Error(`#${e.id} nicht gefunden`);
    const data = { ...(e.fields || {}) };
    const sub = (txt, [from, to], label) => { if (!String(txt).includes(from)) throw new Error(`#${e.id} ${label}: Text nicht gefunden: "${from.slice(0, 60)}"`); return String(txt).replace(from, to); };
    if (e.desc) { let t = r.description; for (const p of e.desc) t = sub(t, p, "Beschreibung"); data.description = t; }
    if (e.story) { let t = r.story; for (const p of e.story) t = sub(t, p, "Wissenswertes"); data.story = t; }
    if (e.setStory) data.story = e.setStory;
    if (e.addStory) data.story = (r.story || "").trimEnd() + e.addStory;
    if (e.step) { const a = j(r.steps); for (const [i, from, to] of e.step) a[i] = sub(a[i], [from, to], "Schritt " + (i + 1)); data.steps = JSON.stringify(a); }
    if (e.tip || e.setTips || e.addTips) {
      let a = j(r.tips);
      if (e.setTips) a = e.setTips;
      for (const [i, from, to] of e.tip || []) a[i] = sub(a[i], [from, to], "Tipp " + (i + 1));
      if (e.addTips) a = [...a, ...e.addTips];
      data.tips = JSON.stringify(a);
    }
    if (e.faq || e.setFaq || e.addFaq) {
      let a = j(r.faq);
      if (e.setFaq) a = e.setFaq;
      for (const [i, ans] of e.faq || []) { if (!a[i]) throw new Error(`#${e.id} FAQ ${i + 1} fehlt`); a[i] = { ...a[i], a: ans }; }
      if (e.addFaq) a = [...a, ...e.addFaq];
      data.faq = JSON.stringify(a);
    }
    const textChanged = ["description", "story", "steps", "tips", "faq"].some((k) => k in data);
    if (textChanged) data.contentUpdatedAt = new Date();
    plan.push({ id: e.id, title: r.title, published: r.published, keys: Object.keys(data), why: e.why, data });
  }
  console.log(`${plan.length} Rezepte geplant:`);
  for (const p of plan) console.log(`#${p.id} ${p.published ? "" : "(Entwurf) "}${p.title.slice(0, 38)} | ${p.keys.join(",")}`);
  if (!APPLY) { console.log("Dry-Run: nichts geschrieben."); return; }
  const all = await prisma.recipe.findMany({ orderBy: { id: "asc" } });
  const bf = path.join(__dirname, "..", "new-recipes", `backup-before-final-review-${Date.now()}.json`);
  fs.writeFileSync(bf, JSON.stringify({ takenAt: new Date().toISOString(), recipes: all }));
  console.log("Backup:", path.basename(bf), all.length, "Rezepte");
  for (const p of plan) await prisma.recipe.update({ where: { id: p.id }, data: p.data });
  fs.writeFileSync(path.join(__dirname, "final-review-changes.json"), JSON.stringify(plan.map(({ id, title, published, keys, why }) => ({ id, title, published, keys, why })), null, 1));
  console.log("Angewendet:", plan.length);
})().catch((e) => { console.error("FEHLER:", e.message); process.exitCode = 1; }).finally(() => prisma.$disconnect());
