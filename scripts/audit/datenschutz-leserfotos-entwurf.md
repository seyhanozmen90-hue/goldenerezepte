# Entwurf: Datenschutzerklärung – Abschnitt „Leserfotos“

Status: **Übernommen (17.12.2026), siehe src/app/datenschutz/page.tsx Abschnitt 9. Diese Datei ist nur noch Arbeitsstand.** (früher: Entwurf, nicht veröffentlicht) Der Text beschreibt das System so, wie es im Code umgesetzt ist (`src/app/api/photos/route.ts`, `src/components/PhotoInvite.tsx`, `src/app/api/admin/photos/route.ts`). Bitte vor dem Einfügen rechtlich prüfen lassen. Offene Punkte stehen unten unter „Noch zu entscheiden“.

Einfügen in `src/app/datenschutz/page.tsx` als neuer Abschnitt (z. B. nach „8. Affiliate-Links (Awin)“), die folgenden Abschnitte um eins hochnummerieren und „Stand“ aktualisieren.

---

## 9. Leserfotos, Name und Kommentar

Unter vielen Rezepten kannst du ein Foto hochladen, das du selbst von einem nachgekochten Rezept gemacht hast. Dabei verarbeite ich folgende Daten:

- das hochgeladene Foto (JPG, PNG oder WebP, höchstens 5 MB),
- optional einen Namen oder Spitznamen (höchstens 40 Zeichen) und einen Kommentar (höchstens 500 Zeichen),
- das Rezept, zu dem das Foto gehört, sowie Datum und Uhrzeit des Uploads,
- deine Bestätigung im Formular, dass du das Foto selbst gemacht hast und mit der Veröffentlichung einverstanden bist,
- einen gekürzten Hashwert deiner IP-Adresse. Deine IP-Adresse selbst wird dafür nicht gespeichert, und der Hashwert lässt sich nicht in die IP-Adresse zurückrechnen. Er dient dazu, Missbrauch und Spam zu begrenzen (zum Beispiel höchstens drei Uploads pro Stunde).

**Zweck und Rechtsgrundlage.** Foto, Name und Kommentar werden nur veröffentlicht, wenn du im Formular das Häkchen setzt und damit einwilligst (Art. 6 Abs. 1 lit. a DSGVO). Der Hashwert der IP-Adresse wird aufgrund meines berechtigten Interesses am Schutz vor Missbrauch gespeichert (Art. 6 Abs. 1 lit. f DSGVO).

**Prüfung vor der Veröffentlichung.** Eingesendete Fotos erscheinen nicht sofort. Ich prüfe jedes Foto und gebe es erst danach frei. Erst dann wird es öffentlich auf der Rezeptseite und gegebenenfalls auf der Startseite angezeigt.

**Öffentliche Sichtbarkeit.** Freigegebene Fotos sowie Name und Kommentar sind für alle Besucher der Website sichtbar und können von Suchmaschinen gefunden werden. Bitte verwende deshalb keinen vollständigen Namen und lade keine Fotos hoch, auf denen andere Personen erkennbar sind, wenn diese nicht zugestimmt haben.

**Speicherort.** Die Fotos werden bei Supabase (USA) gespeichert und über Vercel ausgeliefert. Für die Übermittlung in die USA stützen sich die Anbieter auf das EU-US Data Privacy Framework bzw. EU-Standardvertragsklauseln (siehe Abschnitt 2).

**Speicherdauer.** Das Foto, der Name und der Kommentar bleiben gespeichert, bis du die Entfernung verlangst oder ich sie entferne. Wenn ein Foto entfernt wird, werden die Bilddatei und alle dazugehörigen Angaben einschließlich des Hashwerts gelöscht.

**Widerruf und Entfernung.** Du kannst deine Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen und die Entfernung deines Fotos verlangen. Schreib mir dazu eine E-Mail an goldene.rezepte@gmail.com und nenne das Rezept, bei dem dein Foto erscheint. Weitere Rechte findest du unter „Deine Rechte“.

---

## Noch zu entscheiden (bitte vor dem Veröffentlichen klären)

1. **Fotos, die nicht freigegeben werden.** Im Admin-Bereich gibt es „Freigeben“, „Zurück auf Prüfung“ und „Löschen“. Der Entwurf geht davon aus, dass nicht freigegebene Fotos regelmäßig gelöscht werden. Das ist heute Handarbeit. Sag mir, wie lange abgelehnte oder wartende Fotos maximal bleiben dürfen (zum Beispiel 30 Tage), dann ergänze ich den Satz.
2. **Metadaten (EXIF) der Fotos.** Die Dateien werden unverändert gespeichert. Handyfotos können Aufnahmedatum und Standort enthalten. Entweder baue ich eine automatische Entfernung der Metadaten beim Upload ein (empfohlen), oder der Text muss einen Hinweis darauf enthalten. Dazu ist eine kleine Codeänderung nötig, die ich bisher nicht gemacht habe.
3. **Hinweis im Formular.** Das Formular nennt Einwilligung und Entfernung, verlinkt aber nicht auf die Datenschutzerklärung. Ein Link („Mehr dazu in der Datenschutzerklärung“) wäre sinnvoll. Das ist eine Textänderung am Formular.
4. **Rechtliche Prüfung.** Der Text ist aus dem tatsächlichen Verhalten des Systems abgeleitet und keine Rechtsberatung. Für die Rechtsgrundlagen und die USA-Übermittlung bitte einen Datenschutz-Generator oder eine fachkundige Person prüfen lassen.
