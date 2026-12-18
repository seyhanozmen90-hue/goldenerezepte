"use client";
import { useEffect, useState } from "react";

export default function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const [openedAt, setOpenedAt] = useState(0);

  useEffect(() => setOpenedAt(Date.now()), []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", body: new FormData(e.currentTarget) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error ?? "Das hat leider nicht geklappt.");
        setState("idle");
        return;
      }
      setState("done");
    } catch {
      setError("Das hat leider nicht geklappt. Bitte versuche es später noch einmal.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <aside className="photo-invite" aria-live="polite">
        <strong>Danke für deine Nachricht!</strong>
        <p>Ich habe sie erhalten und antworte dir in der Regel innerhalb weniger Tage per E-Mail.</p>
      </aside>
    );
  }

  return (
    <form onSubmit={onSubmit} className="photo-form" aria-label="Kontaktformular">
      <input type="hidden" name="t" value={openedAt} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="photo-hp" />
      <label>
        Dein Name (optional)
        <input type="text" name="name" maxLength={80} autoComplete="name" />
      </label>
      <label>
        Deine E-Mail-Adresse (für die Antwort)
        <input type="email" name="email" maxLength={200} required autoComplete="email" />
      </label>
      <label>
        Deine Nachricht
        <textarea name="message" maxLength={3000} rows={6} required minLength={10} />
      </label>
      <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.85rem" }}>
        Deine Angaben werden nur gespeichert, um deine Nachricht zu beantworten, und spätestens nach 90 Tagen gelöscht.
        Mehr dazu in der <a href="/datenschutz#kontakt" style={{ color: "var(--gold)" }}>Datenschutzerklärung</a>.
      </p>
      {error && <p className="photo-error" role="alert">{error}</p>}
      <button type="submit" className="btn btn-primary" disabled={state === "sending" || openedAt === 0}>
        {state === "sending" ? "Wird gesendet …" : "Nachricht senden"}
      </button>
    </form>
  );
}
