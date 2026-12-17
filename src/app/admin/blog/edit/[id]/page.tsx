"use client";
import { use, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Cat = { id: number; name: string };
type Form = {
  title: string; slug: string; excerpt: string; content: string; imageUrl: string; imageAlt: string; categoryId: string;
  seoTitle: string; metaDescription: string; authorName: string; status: "draft" | "published"; publishedAt: string;
  sources: string; relatedRecipes: string;
};
const EMPTY: Form = { title: "", slug: "", excerpt: "", content: "", imageUrl: "", imageAlt: "", categoryId: "", seoTitle: "", metaDescription: "", authorName: "Seyhan", status: "draft", publishedAt: "", sources: "", relatedRecipes: "" };

// Quellen: eine pro Zeile als "Beschriftung | https://…". Rezepte: IDs durch Komma getrennt.
const sourcesToText = (json: string | null) => { try { return (JSON.parse(json ?? "[]") as { label: string; url: string }[]).map((s) => `${s.label} | ${s.url}`).join("\n"); } catch { return ""; } };
const textToSources = (t: string) => t.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((p) => p.length >= 2 && p[0] && p[1]).map(([label, url]) => ({ label, url }));
const toLocalInput = (iso: string | null) => (iso ? new Date(iso).toISOString().slice(0, 16) : "");

export default function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const isNew = id === "new";
  const { status } = useSession();
  const router = useRouter();
  const [form, setForm] = useState<Form>(EMPTY);
  const [cats, setCats] = useState<Cat[]>([]);
  const [postId, setPostId] = useState<number | null>(isNew ? null : Number(id));
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/admin");
    if (status !== "authenticated") return;
    fetch("/api/admin/blog/categories").then((r) => r.json()).then(setCats).catch(() => {});
    if (!isNew) {
      fetch(`/api/admin/blog/${id}`).then((r) => r.json()).then((p) => setForm({
        title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content, imageUrl: p.imageUrl ?? "", imageAlt: p.imageAlt ?? "",
        categoryId: p.categoryId ? String(p.categoryId) : "", seoTitle: p.seoTitle ?? "", metaDescription: p.metaDescription ?? "",
        authorName: p.authorName, status: p.status, publishedAt: toLocalInput(p.publishedAt), sources: sourcesToText(p.sources),
        relatedRecipes: (() => { try { return (JSON.parse(p.relatedRecipes ?? "[]") as number[]).join(", "); } catch { return ""; } })(),
      }));
    }
  }, [status, router, id, isNew]);

  const set = (k: keyof Form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    setUploading(true);
    const fd = new FormData(); fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const d = await res.json(); setUploading(false);
    if (d.url) set("imageUrl", d.url); else setMsg("❌ Upload: " + d.error);
  }

  async function save(nextStatus: "draft" | "published") {
    setSaving(true); setMsg("");
    const body = {
      ...form, status: nextStatus,
      publishedAt: nextStatus === "published" && form.publishedAt ? new Date(form.publishedAt).toISOString() : undefined,
      sources: textToSources(form.sources),
      relatedRecipes: form.relatedRecipes.split(/[,\s]+/).map(Number).filter(Boolean),
    };
    const res = await fetch(postId ? `/api/admin/blog/${postId}` : "/api/admin/blog", { method: postId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await res.json(); setSaving(false);
    if (!res.ok) { setMsg("❌ " + d.error); return; }
    setPostId(d.id); setForm((f) => ({ ...f, status: d.status, slug: d.slug, publishedAt: toLocalInput(d.publishedAt) }));
    setMsg(nextStatus === "published" ? "✅ Veröffentlicht" : "✅ Als Entwurf gespeichert");
    if (!postId) router.replace(`/admin/blog/edit/${d.id}`);
  }

  const label = { fontFamily: "system-ui, sans-serif", fontSize: "0.82rem", color: "var(--muted)", display: "block", marginBottom: 4 } as const;
  const row = { marginBottom: "1rem" } as const;

  return (
    <div className="container section" style={{ maxWidth: 860 }}>
      <p><Link href="/admin/blog" style={{ color: "var(--gold)" }}>← Alle Artikel</Link></p>
      <h1 className="section-title">{isNew && !postId ? "Neuer Artikel" : "Artikel bearbeiten"}</h1>
      <p style={{ fontFamily: "system-ui, sans-serif", color: "var(--muted)", fontSize: "0.85rem" }}>
        Status: <strong>{form.status === "published" ? "veröffentlicht" : "Entwurf"}</strong>. Entwürfe sind öffentlich nicht erreichbar und nicht in der Sitemap.
      </p>

      <div style={row}><label style={label}>Titel (Überschrift)</label><input className="form-input" value={form.title} onChange={(e) => set("title", e.target.value)} /></div>
      <div style={row}><label style={label}>Slug (URL-Teil, leer = aus Titel)</label><input className="form-input" value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="z-b-hefe-umrechnen" /></div>
      <div style={row}>
        <label style={label}>Kategorie</label>
        <select className="form-select" value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
          <option value="">– ohne Kategorie –</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div style={row}><label style={label}>Kurzbeschreibung (Einleitung, mind. 40 Zeichen zum Veröffentlichen)</label><textarea className="form-textarea" style={{ minHeight: 80 }} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} /></div>
      <div style={row}>
        <label style={label}>Bild (Titelbild)</label>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <input className="form-input" value={form.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} placeholder="https://… oder hochladen" />
          <label className="btn btn-outline" style={{ cursor: "pointer", whiteSpace: "nowrap", padding: "0.5rem 0.9rem", fontSize: "0.8rem" }}>
            {uploading ? "…" : "📷 Hochladen"}<input type="file" accept="image/*" onChange={upload} style={{ display: "none" }} />
          </label>
        </div>
        {form.imageUrl && (/* eslint-disable-next-line @next/next/no-img-element */ <img src={form.imageUrl} alt="" style={{ maxWidth: 260, marginTop: 8, borderRadius: 8 }} />)}
        <input className="form-input" style={{ marginTop: 8 }} value={form.imageAlt} onChange={(e) => set("imageAlt", e.target.value)} placeholder="Bildbeschreibung (Alt-Text)" />
      </div>
      <div style={row}>
        <label style={label}>Text (Markdown: ## Überschrift, ### Unterüberschrift, - Liste, 1. Liste, **fett**, *kursiv*, [Text](https://…))</label>
        <textarea className="form-textarea" style={{ minHeight: 360, fontFamily: "ui-monospace, monospace" }} value={form.content} onChange={(e) => set("content", e.target.value)} />
        <span style={{ ...label, marginTop: 4 }}>{form.content.length} Zeichen</span>
      </div>
      <div style={row}><label style={label}>SEO-Titel (leer = Titel)</label><input className="form-input" value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} /></div>
      <div style={row}><label style={label}>Meta Description (leer = Kurzbeschreibung; ideal 120–160 Zeichen)</label><textarea className="form-textarea" style={{ minHeight: 60 }} value={form.metaDescription} onChange={(e) => set("metaDescription", e.target.value)} /><span style={label}>{form.metaDescription.length} Zeichen</span></div>
      <div style={row}><label style={label}>Autor</label><input className="form-input" value={form.authorName} onChange={(e) => set("authorName", e.target.value)} /></div>
      <div style={row}><label style={label}>Veröffentlichungsdatum (leer = jetzt; Zukunft = geplant)</label><input className="form-input" type="datetime-local" value={form.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} /></div>
      <div style={row}><label style={label}>Quellen (eine pro Zeile: Beschriftung | https://link)</label><textarea className="form-textarea" style={{ minHeight: 90 }} value={form.sources} onChange={(e) => set("sources", e.target.value)} placeholder="Dr. Oetker: Hefeteig | https://www.oetker.de/…" /></div>
      <div style={row}><label style={label}>Ähnliche Rezepte (Rezept-IDs, durch Komma getrennt, z. B. 15, 20)</label><input className="form-input" value={form.relatedRecipes} onChange={(e) => set("relatedRecipes", e.target.value)} /></div>

      {msg && <p style={{ fontFamily: "system-ui, sans-serif" }}>{msg}</p>}
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <button className="btn btn-outline" disabled={saving} onClick={() => save("draft")}>Als Entwurf speichern</button>
        {postId && <a className="btn btn-outline" href={`/admin/blog/preview/${postId}`} target="_blank" rel="noopener noreferrer">Vorschau ↗</a>}
        <button className="btn btn-primary" disabled={saving} onClick={() => save("published")}>{form.status === "published" ? "Änderungen veröffentlichen" : "Veröffentlichen"}</button>
        {form.status === "published" && <button className="btn btn-outline" disabled={saving} onClick={() => save("draft")}>Zurück zu Entwurf</button>}
      </div>
    </div>
  );
}
