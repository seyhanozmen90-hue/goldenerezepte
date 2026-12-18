"use client";
import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

type Msg = { id: number; name: string | null; email: string; message: string; handled: boolean; createdAt: string };

export default function AdminMessages() {
  const { status } = useSession();
  const router = useRouter();
  const [rows, setRows] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/messages");
    if (res.ok) setRows(await res.json());
    setLoading(false);
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/admin");
    if (status === "authenticated") load();
  }, [status, router, load]);

  async function toggle(id: number, handled: boolean) {
    await fetch("/api/admin/messages", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, handled }) });
    load();
  }

  async function remove(id: number) {
    if (!confirm("Mesaj kalıcı olarak silinsin mi? (Delete this message permanently?)")) return;
    await fetch("/api/admin/messages", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    load();
  }

  const open = rows.filter((m) => !m.handled);
  const done = rows.filter((m) => m.handled);

  const Card = ({ m }: { m: Msg }) => (
    <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, padding: "1rem", fontFamily: "system-ui, sans-serif", fontSize: "0.92rem" }}>
      <div style={{ color: "var(--gold)", marginBottom: 4 }}>{m.name ?? "(kein Name)"} · {m.email}</div>
      <div style={{ color: "var(--muted2)", fontSize: "0.8rem", marginBottom: 8 }}>
        {new Date(m.createdAt).toLocaleString("de-DE")} · {Math.max(0, 90 - Math.floor((Date.now() - new Date(m.createdAt).getTime()) / 86400000))} gün sonra otomatik silinir
      </div>
      <div style={{ whiteSpace: "pre-wrap", color: "var(--text)" }}>{m.message}</div>
      <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
        <a className="btn btn-primary" href={`mailto:${m.email}?subject=${encodeURIComponent("Antwort von GoldeneRezepte")}`}>✉ Antworten</a>
        {m.handled
          ? <button className="btn btn-outline" onClick={() => toggle(m.id, false)}>Tekrar aç</button>
          : <button className="btn btn-outline" onClick={() => toggle(m.id, true)}>✓ Cevaplandı</button>}
        <button className="btn btn-outline" onClick={() => remove(m.id)}>🗑 Sil</button>
      </div>
    </div>
  );

  return (
    <div className="container section">
      <p><Link href="/admin/dashboard" style={{ color: "var(--gold)" }}>← Dashboard</Link></p>
      <h1 className="section-title">Kontaktformular (İletişim mesajları)</h1>
      {loading ? <p>Yükleniyor…</p> : (
        <>
          <h2 style={{ margin: "1.5rem 0 1rem" }}>Yanıt bekleyen ({open.length})</h2>
          {open.length === 0 ? <p style={{ color: "var(--muted)" }}>Bekleyen mesaj yok.</p> : <div style={{ display: "grid", gap: "1rem" }}>{open.map((m) => <Card key={m.id} m={m} />)}</div>}
          <h2 style={{ margin: "2rem 0 1rem" }}>Cevaplanan ({done.length})</h2>
          {done.length === 0 ? <p style={{ color: "var(--muted)" }}>Henüz yok.</p> : <div style={{ display: "grid", gap: "1rem" }}>{done.map((m) => <Card key={m.id} m={m} />)}</div>}
          <p style={{ color: "var(--muted2)", marginTop: "2rem", fontSize: "0.85rem" }}>Mesajlar 90 gün sonra otomatik silinir. Yeni mesaj için e-posta bildirimi yoktur; bu sayfaya zaman zaman bakın.</p>
        </>
      )}
    </div>
  );
}
