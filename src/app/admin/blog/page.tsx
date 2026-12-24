"use client";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Post = { id: number; slug: string; title: string; status: string; publishedAt: string | null; updatedAt: string; views: number; category: { name: string } | null };
type Cat = { id: number; slug: string; name: string; description: string | null; sortOrder: number; _count: { posts: number } };

export default function AdminBlog() {
  const { status } = useSession();
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [cats, setCats] = useState<Cat[]>([]);
  const [newCat, setNewCat] = useState({ name: "", description: "" });
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const [a, b] = await Promise.all([fetch("/api/admin/blog"), fetch("/api/admin/blog/categories")]);
    if (a.ok) setPosts(await a.json());
    if (b.ok) setCats(await b.json());
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/admin");
    if (status === "authenticated") load();
  }, [status, router, load]);

  async function addCat(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/blog/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newCat) });
    const d = await res.json();
    if (!res.ok) { setMsg("❌ " + d.error); return; }
    setNewCat({ name: "", description: "" }); setMsg("✅ Kategorie angelegt"); load();
  }
  async function delCat(c: Cat) {
    if (!confirm(`Kategorie „${c.name}“ löschen? Die ${c._count.posts} Artikel bleiben bestehen (kategorisiz kalır).`)) return;
    await fetch("/api/admin/blog/categories", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id }) });
    load();
  }
  async function delPost(p: Post) {
    if (!confirm(`Artikel „${p.title}“ endgültig löschen?`)) return;
    await fetch(`/api/admin/blog/${p.id}`, { method: "DELETE" });
    load();
  }

  const isLive = (p: Post) => p.status === "published" && !!p.publishedAt && new Date(p.publishedAt) <= new Date();
  const live = posts.filter(isLive).sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!));
  const sorted = [...live, ...posts.filter((p) => !isLive(p))];
  const totalViews = live.reduce((sum, p) => sum + p.views, 0);

  const box = { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, padding: "1rem", fontFamily: "system-ui, sans-serif" } as const;

  return (
    <div className="container section" style={{ maxWidth: 960 }}>
      <p><Link href="/admin/dashboard" style={{ color: "var(--gold)" }}>← Dashboard</Link></p>
      <h1 className="section-title">Küchenwissen-Blog (Blog yönetimi)</h1>
      {msg && <p style={{ fontFamily: "system-ui, sans-serif" }}>{msg}</p>}

      <p style={{ margin: "1rem 0" }}><Link href="/admin/blog/edit/new" className="btn btn-primary">+ Neuer Artikel (yeni yazı)</Link></p>

      <p style={{ ...box, marginBottom: "1rem" }}>
        🟢 Canlıda: <strong>{live.length}</strong> · 📝 Taslak (yayında değil): <strong>{posts.length - live.length}</strong> · 👁 Toplam görüntülenme: <strong>{totalViews}</strong>
      </p>

      <div style={{ display: "grid", gap: "0.6rem" }}>
        {posts.length === 0 && <p style={{ ...box, color: "var(--muted)" }}>Noch keine Artikel. Auf der Seite /kuechenwissen werden bis dahin die Grundlagen angezeigt.</p>}
        {sorted.map((p) => (
          <div key={p.id} style={{ ...box, borderLeft: isLive(p) ? "6px solid #2e9e4f" : "6px solid var(--border)", opacity: isLive(p) ? 1 : 0.75, display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
            <div>
              <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", marginBottom: "0.35rem", flexWrap: "wrap" }}>
                <span style={{ background: isLive(p) ? "#2e9e4f" : "#666", color: "#fff", borderRadius: 999, padding: "0.15rem 0.7rem", fontSize: "0.75rem", fontWeight: 700 }}>{isLive(p) ? "CANLIDA" : "TASLAK"}</span>
                {isLive(p) && <span style={{ fontWeight: 700 }}>👁 {p.views} görüntülenme</span>}
              </div>
              <strong>{p.title}</strong>
              <div style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                {p.status !== "published" ? "📝 Entwurf" : p.publishedAt && new Date(p.publishedAt) > new Date() ? `🕒 geplant für ${new Date(p.publishedAt).toLocaleString("de-DE")}` : "✅ veröffentlicht"} · {p.category?.name ?? "ohne Kategorie"} · /kuechenwissen/{p.slug}
              </div>
            </div>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              <Link href={`/admin/blog/edit/${p.id}`} className="btn btn-outline" style={{ padding: "0.4rem 0.9rem", fontSize: "0.85rem" }}>Bearbeiten</Link>
              <a href={`/admin/blog/preview/${p.id}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ padding: "0.4rem 0.9rem", fontSize: "0.85rem" }}>Vorschau</a>
              {p.status === "published" && p.publishedAt && new Date(p.publishedAt) <= new Date() && <a href={`/kuechenwissen/${p.slug}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ padding: "0.4rem 0.9rem", fontSize: "0.85rem" }}>Live ↗</a>}
              <button className="btn btn-outline" style={{ padding: "0.4rem 0.9rem", fontSize: "0.85rem" }} onClick={() => delPost(p)}>Löschen</button>
            </div>
          </div>
        ))}
      </div>

      <h2 className="section-title" style={{ marginTop: "2.5rem" }}>Kategorien (kategoriler)</h2>
      <div style={{ display: "grid", gap: "0.5rem", marginBottom: "1rem" }}>
        {cats.map((c) => (
          <div key={c.id} style={{ ...box, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span><strong>{c.name}</strong> <span style={{ color: "var(--muted)", fontSize: "0.8rem" }}>/{c.slug} · {c._count.posts} Artikel</span></span>
            <button className="btn btn-outline" style={{ padding: "0.3rem 0.8rem", fontSize: "0.8rem" }} onClick={() => delCat(c)}>Löschen</button>
          </div>
        ))}
      </div>
      <form onSubmit={addCat} style={{ ...box, display: "grid", gap: "0.5rem" }}>
        <input className="form-input" placeholder="Name, z. B. Backen Grundlagen" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} required />
        <input className="form-input" placeholder="Kurzbeschreibung (optional)" value={newCat.description} onChange={(e) => setNewCat({ ...newCat, description: e.target.value })} />
        <button className="btn btn-primary" type="submit" style={{ justifySelf: "start" }}>Kategorie anlegen</button>
      </form>
    </div>
  );
}
