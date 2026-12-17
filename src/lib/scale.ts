// Portionen umrechnen: Mengen am Zeilenanfang und Gramm/Milliliter-Angaben in Klammern werden skaliert.
// Zeilen ohne Menge ("Salz nach Geschmack", "Saft von 1 Limette") bleiben unverändert.

const FRACTIONS: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };
const NUM = String.raw`(?:\d+(?:[.,]\d+)?\s+\d+\/\d+|\d+\s*[½¼¾⅓⅔⅛]|\d+\/\d+|\d+(?:[.,]\d+)?|[½¼¾⅓⅔⅛])`;
const RANGE = new RegExp(String.raw`^(${NUM})(?:\s*[–-]\s*(${NUM}))?`);

export function parseAmount(s: string): number | null {
  const t = s.trim();
  let m: RegExpMatchArray | null;
  if ((m = t.match(/^(\d+)\s*([½¼¾⅓⅔⅛])$/))) return parseInt(m[1], 10) + FRACTIONS[m[2]];
  if (FRACTIONS[t] !== undefined) return FRACTIONS[t];
  if ((m = t.match(/^(\d+)\s+(\d+)\/(\d+)$/))) return parseInt(m[1], 10) + parseInt(m[2], 10) / parseInt(m[3], 10);
  if ((m = t.match(/^(\d+)\/(\d+)$/))) return parseInt(m[1], 10) / parseInt(m[2], 10);
  if (/^\d+(?:[.,]\d+)?$/.test(t)) return parseFloat(t.replace(",", "."));
  return null;
}

const NICE: [number, string][] = [[0.25, "¼"], [1 / 3, "⅓"], [0.5, "½"], [2 / 3, "⅔"], [0.75, "¾"]];

export function formatAmount(n: number, metric: boolean): string {
  if (metric) {
    if (n >= 1000 && n % 1000 === 0) return String(n);
    if (n >= 100) return String(Math.round(n / 5) * 5);
    return String(Math.round(n));
  }
  const whole = Math.floor(n + 1e-9);
  const frac = n - whole;
  if (frac < 0.1) return String(whole || 0);
  if (frac > 0.9) return String(whole + 1);
  for (const [v, sym] of NICE) {
    if (Math.abs(frac - v) < 0.09) return whole ? `${whole}${sym}` : sym;
  }
  // Rest auf das nächste Viertel runden (z. B. 1,1 Eier wird zu 1, 1,4 wird zu 1½).
  const q = Math.round(n * 4) / 4;
  const qw = Math.floor(q);
  const qf = q - qw;
  const sym = qf === 0 ? "" : qf === 0.25 ? "¼" : qf === 0.5 ? "½" : "¾";
  return `${qw || ""}${sym}` || "0";
}

const PLURAL: Record<string, string> = {
  Dose: "Dosen", Prise: "Prisen", Zehe: "Zehen", Bund: "Bunde", Packung: "Packungen", Tasse: "Tassen", Scheibe: "Scheiben",
  Stange: "Stangen", Zweig: "Zweige", Kugel: "Kugeln", Tafel: "Tafeln", Würfel: "Würfel", Schote: "Schoten", Zwiebel: "Zwiebeln",
  Möhre: "Möhren", Karotte: "Karotten", Paprikaschote: "Paprikaschoten", Kartoffel: "Kartoffeln", Tomate: "Tomaten", Ei: "Eier",
};

function pluralize(rest: string, amount: number): string {
  if (amount <= 1.0001) return rest;
  // "kleine Karotte" / "große Zwiebel": Substantiv am Ende des ersten Wortes oder nach Adjektiv.
  return rest.replace(/^((?:kleine|kleiner|große|großer|mittelgroße|mittelgroßer|reife|reifer|weiche|weicher|frische|frischer)\s+)?([A-ZÄÖÜ][\wäöüß-]*)/, (m, adj = "", noun) => {
    const p = PLURAL[noun];
    const adjPl = adj.replace(/(kleine|große|mittelgroße|reife|weiche|frische)r\s/, "$1 ");
    return p ? `${adjPl}${p}` : m;
  });
}

// Skaliert jede Gramm-/Milliliter-Angabe innerhalb von Klammern, auch mehrere und Bereiche:
// "(ca. 150 g)", "(50 g für die Soße, 100 g zum Überbacken)", "(100–150 g)".
function scaleParenthetical(text: string, f: number): string {
  return text.replace(/\(([^()]*)\)/g, (_m, inner: string) => {
    const scaled = inner.replace(/(\d+(?:[.,]\d+)?)(?:\s*([–-])\s*(\d+(?:[.,]\d+)?))?\s*(g|kg|ml|l)\b/g, (_x, a: string, dash: string | undefined, b: string | undefined, unit: string) => {
      const va = formatAmount(parseFloat(a.replace(",", ".")) * f, true);
      if (b === undefined) return `${va} ${unit}`;
      return `${va}${dash}${formatAmount(parseFloat(b.replace(",", ".")) * f, true)} ${unit}`;
    });
    return `(${scaled})`;
  });
}

export function scaleLine(line: string, factor: number): string {
  if (Math.abs(factor - 1) < 1e-9) return line;
  const prefix = line.match(/^(Optional:\s*)/i)?.[1] ?? "";
  if (prefix) return prefix + scaleLine(line.slice(prefix.length), factor);
  const m = line.match(RANGE);
  if (!m) return scaleParenthetical(line, factor);
  const a = parseAmount(m[1]);
  if (a === null) return scaleParenthetical(line, factor);
  const b = m[2] ? parseAmount(m[2]) : null;
  const afterNum = line.slice(m[0].length);
  const unit = afterNum.match(/^\s*(g|kg|ml|l|cl)\b/i);
  const metric = !!unit;
  const na = a * factor;
  const nb = b !== null ? b * factor : null;
  const head = nb !== null ? `${formatAmount(na, metric)}–${formatAmount(nb, metric)}` : formatAmount(na, metric);
  let rest = afterNum;
  const shown = parseAmount(formatAmount(nb ?? na, metric)) ?? (nb ?? na);
  if (!metric) rest = rest.replace(/^(\s*)([\s\S]*)$/, (_x, sp, r) => sp + pluralize(r, shown));
  return scaleParenthetical(head + rest, factor);
}
