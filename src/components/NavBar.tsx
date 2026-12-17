"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const FbIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.514c-1.491 0-1.956.93-1.956 1.883v2.258h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/>
  </svg>
);

const CATEGORIES = ["Hauptgerichte", "Vorspeisen", "Desserts", "Suppen", "Salate", "Backen"];

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const catRef = useRef<HTMLDivElement>(null);
  const close = () => { setOpen(false); setCatOpen(false); };

  // Dropdown schließt bei Klick außerhalb und mit Escape.
  useEffect(() => {
    if (!catOpen) return;
    const onClick = (e: MouseEvent) => { if (catRef.current && !catRef.current.contains(e.target as Node)) setCatOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setCatOpen(false); };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onClick); document.removeEventListener("keydown", onKey); };
  }, [catOpen]);

  return (
    <nav aria-label="Hauptnavigation">
      <Link href="/" className="nav-logo" onClick={close}>
        Goldene<span>Rezepte</span>
      </Link>

      <div className="fb-nav-buttons">
        <a
          href="https://www.facebook.com/profile.php?id=61588997481232"
          target="_blank"
          rel="noopener noreferrer"
          className="fb-nav-link"
          aria-label="Meine Facebook-Seite"
        >
          <FbIcon />
          <span className="fb-nav-label">Facebook</span>
        </a>
      </div>

      <div className={`nav-links${open ? " nav-open" : ""}`}>
        <Link href="/" onClick={close}>Startseite</Link>
        <Link href="/rezepte" onClick={close}>Alle Rezepte</Link>

        <div className="nav-dropdown" ref={catRef}>
          <button
            type="button"
            className="nav-dropdown-btn"
            aria-expanded={catOpen}
            aria-haspopup="true"
            onClick={() => setCatOpen((v) => !v)}
          >
            Kategorien <span aria-hidden="true">{catOpen ? "▴" : "▾"}</span>
          </button>
          {catOpen && (
            <div className="nav-dropdown-menu" role="menu">
              {CATEGORIES.map((c) => (
                <Link key={c} href={`/rezepte?kategorie=${encodeURIComponent(c)}`} onClick={close} role="menuitem">{c}</Link>
              ))}
            </div>
          )}
        </div>

        <Link href="/kuechenwissen" onClick={close}>Küchenwissen</Link>
        <Link href="/wochenplan" onClick={close}>Wochenplan</Link>
        <Link href="/ueber-uns" onClick={close}>Über mich</Link>
        <Link href="/kontakt" onClick={close}>Kontakt</Link>
      </div>

      <button
        className={`nav-hamburger${open ? " nav-hamburger-open" : ""}`}
        onClick={() => setOpen((v) => !v)}
        aria-label="Menü öffnen"
        aria-expanded={open}
      >
        <span />
        <span />
        <span />
      </button>
    </nav>
  );
}
