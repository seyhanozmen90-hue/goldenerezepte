import { scaleLine } from "../../src/lib/scale.ts";
const cases = [
  ["500 g Kartoffeln", 2], ["2 Möhren (ca. 150 g)", 1.5], ["1/2 Tasse gesüßte Kondensmilch (ca. 150 g)", 2], ["1 1/2 EL Zucker", 2], ["½ TL Zimt", 3],
  ["2–3 EL Öl", 2], ["2-3 EL Öl", 0.5], ["1 Dose Kokosmilch (400 ml)", 2], ["1 kleine Karotte", 3], ["Salz nach Geschmack", 2], ["Saft von 1 Limette", 2],
  ["250 g Mehl", 1.5], ["170 g Butter", 1.5], ["1 Ei", 1.5], ["1 Prise Salz", 2], ["2 Knoblauchzehen", 2], ["1 gehäufter TL Zucker", 0.5],
  ["75 g Butter", 1.5], ["1 kg Äpfel", 3], ["¾ Tasse Milch", 2], ["1 große Zwiebel", 2], ["Optional: 50 g Frischkäse", 2],
];
for (const [l, f] of cases) console.log(String(f).padEnd(4), l.padEnd(46), "→", scaleLine(l, f));
