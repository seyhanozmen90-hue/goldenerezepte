import React from "react";

// Kleiner, sicherer Markdown-Renderer für Blog-Artikel. Kein rohes HTML: Text wird von React escaped.
// Unterstützt: ## / ### Überschriften, Absätze, - Listen, 1. Listen, > Zitate, Tabellen (| a | b |), **fett**, *kursiv*, [Text](https://…).

const SAFE_URL = /^(https?:\/\/|\/(?!\/))/i;

function inline(text: string, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyBase}-${i++}`;
    if (tok.startsWith("**")) out.push(<strong key={key}>{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith("*")) out.push(<em key={key}>{tok.slice(1, -1)}</em>);
    else {
      const lm = tok.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      if (lm && SAFE_URL.test(lm[2])) {
        const external = /^https?:/i.test(lm[2]);
        out.push(
          <a key={key} href={lm[2]} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{lm[1]}</a>
        );
      } else out.push(tok);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function renderMarkdown(src: string): React.ReactNode[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const nodes: React.ReactNode[] = [];
  let para: string[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  let k = 0;

  const flushPara = () => {
    if (para.length) { nodes.push(<p key={`p${k++}`} className="recipe-description">{inline(para.join(" "), `p${k}`)}</p>); para = []; }
  };
  const flushList = () => {
    if (!list) return;
    const Tag = list.ordered ? "ol" : "ul";
    nodes.push(
      <Tag key={`l${k++}`} className="blog-list">
        {list.items.map((it, j) => <li key={j}>{inline(it, `li${k}-${j}`)}</li>)}
      </Tag>
    );
    list = null;
  };

  // Tabellenzeilen "| a | b |" sammeln; die zweite Zeile "|---|---:|" trennt Kopf und Inhalt.
  let table: string[] = [];
  const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const flushTable = () => {
    if (!table.length) return;
    const rows = table.map(cells);
    table = [];
    const hasHead = rows.length > 1 && rows[1].every((c) => /^:?-{2,}:?$/.test(c));
    const head = hasHead ? rows[0] : null;
    const body = hasHead ? rows.slice(2) : rows;
    const align = (j: number) => (hasHead && rows[1][j]?.endsWith(":") ? { textAlign: "right" as const } : undefined);
    const id = k++;
    nodes.push(
      <div key={`t${id}`} className="blog-table-wrap">
        <table className="blog-table">
          {head && (
            <thead>
              <tr>{head.map((c, j) => <th key={j} style={align(j)}>{inline(c, `th${id}-${j}`)}</th>)}</tr>
            </thead>
          )}
          <tbody>
            {body.map((r, i) => (
              <tr key={i}>{r.map((c, j) => <td key={j} style={align(j)}>{inline(c, `td${id}-${i}-${j}`)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^\|.*\|$/.test(line)) { flushPara(); flushList(); table.push(line); continue; }
    flushTable();
    if (!line.trim()) { flushPara(); flushList(); continue; }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^###\s+(.+)$/))) { flushPara(); flushList(); nodes.push(<h3 key={`h${k++}`} className="steps-subtitle">{inline(m[1], `h${k}`)}</h3>); continue; }
    if ((m = line.match(/^##\s+(.+)$/))) { flushPara(); flushList(); nodes.push(<h2 key={`h${k++}`} className="recipe-section-title">{inline(m[1], `h${k}`)}</h2>); continue; }
    if ((m = line.match(/^>\s?(.*)$/))) { flushPara(); flushList(); nodes.push(<blockquote key={`q${k++}`} className="blog-quote">{inline(m[1], `q${k}`)}</blockquote>); continue; }
    if ((m = line.match(/^[-*]\s+(.+)$/))) { flushPara(); if (!list || list.ordered) { flushList(); list = { ordered: false, items: [] }; } list.items.push(m[1]); continue; }
    if ((m = line.match(/^\d+[.)]\s+(.+)$/))) { flushPara(); if (!list || !list.ordered) { flushList(); list = { ordered: true, items: [] }; } list.items.push(m[1]); continue; }
    flushList();
    para.push(line.trim());
  }
  flushPara(); flushList(); flushTable();
  return nodes;
}
