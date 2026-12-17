# Test- und Umsetzungsbericht: Zeitfelder und Küchenwissen-Blog (2026-12-17)

## Ergebnis auf der Live-Datenbank
- Backup unmittelbar vorher: `scripts/new-recipes/backup-final-pre-migration-*.json` (294 Rezepte, 1 Leserfoto).
- Migration (rein additiv) angewendet: 11 neue optionale Spalten in Recipe + Tabellen BlogCategory/BlogPost (mit Row Level Security).
- Vergleich der Inhalte vor/nach Migration und nach dem Schreiben der Zeiten: 294 Rezepte, 0 geänderte Inhaltsspalten, 0 geänderte Slugs (URLs), 0 geänderte Bild-URLs, Leserfotos unverändert.
- 178 Rezepte mit Zeitdaten: 129 geschätzt (Anzeige mit "ca."), 27 eindeutig aus dem Text, 11 geprüft ohne Wartezeit; 31 mit Einheit "Stück".

## Tests (vorher, in Kopie des Live-Schemas)
- Migration + Zeitdaten + Rollback in einer 1:1-Kopie der Live-Tabellen: Inhalte unverändert; nach Rollback wieder exakt 20 Spalten / 294 Rezepte.
- Backup-Wiederherstellung in ein leeres Schema: 294 Rezepte und 1 Leserfoto inhaltlich identisch zur Live-DB (nur Besucherzähler views/updatedAt weichen ab).
- Blog-Adminpanel (Browser): Artikel anlegen, Entwurf speichern (öffentlich 404), veröffentlichen (öffentlich 200, in Sitemap, BlogPosting-Schema, Quellen-Link, auf der Übersichtsseite), Vorschau mit Login; Entwurf/geplant/leere Kategorie 404; HTML wird escaped; zu kurze Texte, reservierte oder doppelte Slugs werden abgelehnt.
- Zeit-Anzeige: Karten, Detailseite, Wochenplan und Recipe-Schema stimmen überein (z. B. "ca. 9 Std. 30 Min. (über Nacht einfrieren)" und PT9H30M).
- Schnelle Rezepte: nur Gesamtzeit <= 30 Min., keine geschätzten Zeiten, keine unbezifferten Wartezeiten.
- Portionsrechner: alle 15.552 echten Zutatenzeilen bei 4 Faktoren, 0 Probleme (mehrere Gramm-Angaben in einer Klammer werden jetzt skaliert).
- A4-Druck, mobile Ansicht (375 px), `next build`: ohne Fehler.
- Küchenwissen: Themen-Buttons überlappten den Text (globale nav-Regel); behoben, ebenso bei Seitennavigation und Admin-Seitenleiste.

## Hinweise
- Geschätzte Zeiten sind realistische Annahmen, keine getesteten Rezeptzeiten; sie werden mit "ca." angezeigt (timesEstimated).
- Liste aller 140 Fälle mit Problem, Entscheidung und Begründung: `scripts/audit/times-manuelle-pruefung.csv`.
- Rollback: `scripts/audit/rollback-plan.md`.
