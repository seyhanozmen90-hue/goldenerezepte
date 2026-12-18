import type { Metadata } from "next";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import ImageNote from "@/components/ImageNote";

export const metadata: Metadata = {
  title: "Datenschutz – GoldeneRezepte",
  description: "Datenschutzerklärung von GoldeneRezepte.",
};

const linkStyle = { color: "var(--gold)" };

export default function Datenschutz() {
  return (
    <>
      <NavBar />
      <div className="container section" style={{ maxWidth: "760px" }}>
        <h1 className="section-title">Datenschutzerklärung</h1>

        <div className="legal-body">
          <h2>1. Verantwortliche Person</h2>
          <p>
            Seyhan Özmen<br />
            1847/3 Sokak No:26, Kat:3<br />
            Karşıyaka, Izmir, Türkei<br />
            E-Mail: goldene.rezepte@gmail.com
          </p>

          <h2>2. Hosting und Datenspeicherung</h2>
          <p>
            Diese Website wird bei der Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA,
            gehostet. Beim Aufruf der Website verarbeitet Vercel technisch notwendige Daten wie deine
            IP-Adresse, um die Seiten auszuliefern. Die Rezeptdaten und Bilder werden in einer Datenbank
            bei Supabase gespeichert; der Projektstandort liegt in Frankfurt am Main (EU). Ausgeliefert
            werden sie über Vercel. Rechtsgrundlage ist mein berechtigtes Interesse an einem sicheren und
            zuverlässigen Betrieb der Website (Art. 6 Abs. 1 lit. f DSGVO).
          </p>
          <p>
            Mit beiden Anbietern bestehen Auftragsverarbeitungsverträge (Data Processing Addendum), die
            EU-Standardvertragsklauseln enthalten; Vercel ist außerdem unter dem EU-US Data Privacy
            Framework zertifiziert. Beide Anbieter setzen Unternehmen außerhalb der EU ein (zum Beispiel
            in den USA). Es kann daher nicht ausgeschlossen werden, dass für Support- und Betriebszwecke
            aus Drittländern auf Daten zugegriffen wird.
          </p>

          <h2>3. Server-Log-Dateien</h2>
          <p>
            Beim Besuch der Website werden automatisch Informationen in sogenannten Server-Log-Dateien
            gespeichert, die dein Browser übermittelt:
          </p>
          <ul>
            <li>Browsertyp und -version</li>
            <li>verwendetes Betriebssystem</li>
            <li>Referrer-URL</li>
            <li>IP-Adresse bzw. Hostname des zugreifenden Rechners</li>
            <li>Uhrzeit der Serveranfrage</li>
          </ul>
          <p>
            Diese Daten werden nicht mit anderen Datenquellen zusammengeführt und nur für den Betrieb
            und die Sicherheit der Website verwendet (Art. 6 Abs. 1 lit. f DSGVO). Vercel löscht diese
            Protokolldaten nach kurzer Zeit automatisch; nach den Angaben von Vercel je nach Tarif nach
            einem Tag bis höchstens 30 Tagen.
          </p>

          <h2 id="einwilligung">4. Einwilligung in Cookies</h2>
          <p>
            Wenn du die Website aus dem Europäischen Wirtschaftsraum, dem Vereinigten Königreich oder der
            Schweiz besuchst, wirst du beim ersten Besuch über die Einwilligungsabfrage von Google (eine
            von Google zertifizierte Consent-Management-Plattform) um deine Einwilligung in Analyse- und
            Werbe-Cookies gebeten. Solange du nicht eingewilligt hast, laufen Google Analytics und Google
            AdSense in einem eingeschränkten Modus ohne Analyse- oder Werbe-Cookies und ohne
            personalisierte Werbung.
          </p>
          <p>
            Das Speichern von und der Zugriff auf Informationen in deinem Endgerät (zum Beispiel Cookies)
            erfolgt nur mit deiner Einwilligung (§ 25 Abs. 1 TDDDG), es sei denn, er ist technisch
            erforderlich (§ 25 Abs. 2 Nr. 2 TDDDG). Die Einwilligungsabfrage selbst stammt von Google; deine
            Auswahl wird in Cookies in deinem Browser gespeichert (zum Beispiel FCCDCF und FCNEC), damit sie
            bei späteren Besuchen berücksichtigt wird.
          </p>
          <p>
            Bitte beachte: Auch bevor du eine Auswahl getroffen hast, lädt dein Browser die Skripte von
            Google (Einwilligungsabfrage, Google Analytics, Google AdSense) von Servern von Google. Dabei wird
            technisch bedingt deine IP-Adresse an Google übertragen. Ohne deine Einwilligung setzen Google
            Analytics und Google AdSense keine Analyse- oder Werbe-Cookies; nach Angaben von Google können sie
            jedoch einfache Messsignale ohne Cookies übermitteln.
          </p>
          <p>
            Du kannst deine Auswahl jederzeit ändern oder widerrufen – über den Link
            „Cookie-Einstellungen“ unten auf jeder Seite oder indem du die Cookies dieser Website
            in deinem Browser löschst; beim nächsten Besuch wird die Abfrage dann erneut angezeigt.
          </p>

          <h2>5. Google Analytics</h2>
          <p>
            Diese Website verwendet Google Analytics 4, einen Webanalysedienst der Google Ireland Limited,
            Gordon House, Barrow Street, Dublin 4, Irland. Google Analytics verwendet Cookies und ähnliche
            Technologien, um die Nutzung der Website auszuwerten. Die erzeugten Informationen können an
            Server von Google in den USA übertragen werden; Google stützt sich dafür auf das EU-US Data
            Privacy Framework bzw. EU-Standardvertragsklauseln. Die Daten auf Ereignisebene werden in Google
            Analytics höchstens 14 Monate aufbewahrt. Die Funktion Google Signals und die Verwendung der Daten
            für personalisierte Werbung sind für diese Website in Google Analytics ausgeschaltet.
          </p>
          <p>
            Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die du jederzeit
            widerrufen kannst (siehe Abschnitt 4). Zusätzlich kannst du die Erfassung mit dem{" "}
            <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" style={linkStyle}>
              Browser-Add-on zur Deaktivierung von Google Analytics
            </a>{" "}
            verhindern.
          </p>

          <h2>6. Google AdSense</h2>
          <p>
            Diese Website nutzt Google AdSense, einen Werbedienst der Google Ireland Limited, Gordon House,
            Barrow Street, Dublin 4, Irland. Google AdSense verwendet Cookies und ähnliche Technologien, um
            Anzeigen einzublenden – mit deiner Einwilligung auch personalisiert auf Grundlage deiner
            früheren Besuche auf dieser und anderen Websites.
          </p>
          <p>
            Google und seine Werbepartner können dabei Cookies, Geräte- und Werbekennungen, deine
            IP-Adresse sowie sogenannte Web Beacons (Zählpixel) und ähnliche Technologien verwenden, um
            Anzeigen auszuliefern, ihre Wirkung zu messen, Missbrauch zu verhindern und – mit deiner
            Einwilligung – Anzeigen zu personalisieren. Anzeigen können dabei auch von Drittanbietern
            ausgespielt werden, die über Google Werbung schalten; diese können ebenfalls Cookies und
            vergleichbare Kennungen verwenden. Ohne deine Einwilligung werden im Europäischen
            Wirtschaftsraum, im Vereinigten Königreich und in der Schweiz keine personalisierten Anzeigen
            ausgespielt. Wie Google Daten verwendet, wenn du Websites oder Apps von Partnern nutzt, erklärt
            Google unter{" "}
            <a href="https://policies.google.com/technologies/partner-sites?hl=de" target="_blank" rel="noopener noreferrer" style={linkStyle}>
              policies.google.com/technologies/partner-sites
            </a>.
          </p>
          <p>
            Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Personalisierte Werbung
            kannst du außerdem in den{" "}
            <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" style={linkStyle}>
              Werbeeinstellungen von Google
            </a>{" "}
            deaktivieren. Weitere Informationen findest du unter{" "}
            <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer" style={linkStyle}>
              policies.google.com/technologies/ads
            </a>.
          </p>

          <h2>7. Link zu Facebook</h2>
          <p>
            Auf dieser Website befindet sich ein einfacher Link zu meiner Facebook-Seite. Es werden keine
            Facebook-Plugins eingebunden; Daten werden erst an Meta Platforms Ireland Ltd. übertragen, wenn
            du den Link anklickst und Facebook besuchst.
          </p>

          <h2 id="awin">8. Affiliate-Links (Awin)</h2>
          <p>
            Zurzeit enthält diese Website keine Affiliate-Links. Sollte ich künftig wieder gekennzeichnete
            Empfehlungslinks (zum Beispiel über das Partnernetzwerk Awin AG, Eichhornstraße 3, 10785 Berlin)
            einbinden, informiere ich hier vorher darüber, welche Daten dabei verarbeitet werden und auf
            welcher Grundlage.
          </p>

          <h2 id="leserfotos">9. Leserfotos, Name und Kommentar</h2>
          <p>
            Unter vielen Rezepten kannst du ein Foto hochladen, das du selbst von einem nachgekochten Rezept
            gemacht hast. Dabei verarbeite ich folgende Daten:
          </p>
          <ul>
            <li>das hochgeladene Foto (JPG, PNG oder WebP, höchstens 5 MB),</li>
            <li>optional einen Namen oder Spitznamen (höchstens 40 Zeichen) und einen Kommentar (höchstens 500 Zeichen),</li>
            <li>das Rezept, zu dem das Foto gehört, sowie Datum und Uhrzeit des Uploads,</li>
            <li>
              deine Bestätigung im Formular, dass du das Foto selbst gemacht hast und mit der Veröffentlichung
              einverstanden bist, zusammen mit der Version des Bestätigungstextes. Der Zeitpunkt des Uploads
              gilt als Zeitpunkt der Einwilligung; beides dient als Nachweis (Art. 7 Abs. 1 DSGVO),
            </li>
            <li>
              ein Pseudonym deiner IP-Adresse. Dafür wird deine IP-Adresse mit einem geheimen Schlüssel
              verrechnet (HMAC-SHA-256) und der Wert gekürzt; die IP-Adresse selbst wird nicht gespeichert. Das
              Pseudonym dient nur dazu, Missbrauch und Spam zu begrenzen (höchstens drei Uploads pro Stunde)
              und wird nach 24 Stunden automatisch gelöscht. Weil es nur pseudonymisiert, nicht anonymisiert
              ist, behandle ich es wie ein personenbezogenes Datum.
            </li>
          </ul>
          <p>
            <strong>Zweck und Rechtsgrundlage.</strong> Foto, Name und Kommentar werden nur veröffentlicht, wenn
            du im Formular das Häkchen setzt und damit einwilligst (Art. 6 Abs. 1 lit. a DSGVO). Der Hashwert der
            IP-Adresse wird aufgrund meines berechtigten Interesses am Schutz vor Missbrauch gespeichert (Art. 6
            Abs. 1 lit. f DSGVO).
          </p>
          <p>
            <strong>Prüfung vor der Veröffentlichung.</strong> Eingesendete Fotos erscheinen nicht automatisch. Ich
            prüfe jedes Foto und gebe es erst danach frei. Abgelehnte Fotos werden gelöscht. Fotos, die nicht
            freigegeben werden, werden spätestens nach 90 Tagen automatisch gelöscht.
          </p>
          <p>
            <strong>Metadaten.</strong> Beim Hochladen werden alle Metadaten aus dem Foto entfernt, zum Beispiel
            Aufnahmeort (GPS), Aufnahmezeitpunkt und Gerätedaten (EXIF).
          </p>
          <p>
            <strong>Öffentliche Sichtbarkeit.</strong> Freigegebene Fotos sowie Name und Kommentar sind für alle
            Besucher der Website sichtbar und können von Suchmaschinen gefunden werden. Bitte verwende deshalb
            keinen vollständigen Namen und lade keine Fotos hoch, auf denen andere Personen erkennbar sind, wenn
            diese nicht zugestimmt haben. Die Angabe eines Namens ist freiwillig.
          </p>
          <p>
            <strong>Speicherort und Speicherdauer.</strong> Die Fotos werden bei Supabase (Projektstandort Frankfurt
            am Main, EU) gespeichert und über Vercel ausgeliefert; zu möglichen Zugriffen aus Drittländern siehe
            Abschnitt 2. Veröffentlichte Fotos bleiben gespeichert, solange der Zweck der Veröffentlichung besteht
            und deine Einwilligung nicht widerrufen wurde. Wird ein Foto entfernt, werden die Bilddatei und alle
            dazugehörigen Angaben sofort gelöscht. In den automatischen Datenbank-Sicherungen von Supabase, die
            dort 7 Tage aufbewahrt werden, können die Angaben noch bis zu 7 Tage länger enthalten sein. Zusätzlich
            fertige ich gelegentlich Sicherungskopien der Rezeptdaten auf meinem eigenen Rechner an; sie enthalten
            auch die Angaben zu Leserfotos und werden gelöscht, sobald ich sie nicht mehr brauche.
          </p>
          <p>
            <strong>Widerruf und Entfernung.</strong> Du kannst deine Einwilligung jederzeit mit Wirkung für die
            Zukunft widerrufen und die Entfernung deines Fotos verlangen. Schreib mir dazu eine E-Mail an
            goldene.rezepte@gmail.com und nenne das Rezept, bei dem dein Foto erscheint. Weitere Rechte findest du
            unter „Deine Rechte“.
          </p>


          <h2 id="kontakt">10. Kontakt per E-Mail und Kontaktformular</h2>
          <p>
            Wenn du mir eine E-Mail schreibst, verwende ich deine Angaben (E-Mail-Adresse und Inhalt der
            Nachricht) ausschließlich, um deine Anfrage zu beantworten (Art. 6 Abs. 1 lit. f DSGVO). Mein
            E-Mail-Postfach wird bei Google (Gmail) geführt; deine Nachricht wird deshalb auf Servern von
            Google verarbeitet, auch in den USA. Die Nachricht lösche ich, sobald deine Anfrage abschließend
            beantwortet ist und keine Rückfragen mehr zu erwarten sind.
          </p>
          <p>
            <strong>Kontaktformular.</strong> Im Formular auf der Seite „Kontakt“ gibst du deine E-Mail-Adresse
            und eine Nachricht an, optional einen Namen. Zusätzlich werden der Zeitpunkt der Nachricht und ein
            Pseudonym deiner IP-Adresse gespeichert (HMAC-SHA-256 mit geheimem Schlüssel, gekürzt; die
            IP-Adresse selbst wird nicht gespeichert). Das Pseudonym dient nur dem Schutz vor Missbrauch und Spam
            (höchstens drei Nachrichten pro Stunde) und wird nach 24 Stunden gelöscht. Weil es nur
            pseudonymisiert, nicht anonymisiert ist, behandle ich es wie ein personenbezogenes Datum. Zum
            Spamschutz verwende ich außerdem ein verstecktes Feld und eine Mindest-Ausfüllzeit; es werden dafür
            keine Dienste Dritter und keine Cookies eingesetzt.
          </p>
          <p>
            Rechtsgrundlage ist mein berechtigtes Interesse an der Beantwortung von Anfragen und am Schutz vor
            Missbrauch (Art. 6 Abs. 1 lit. f DSGVO), bei vertragsbezogenen Anfragen Art. 6 Abs. 1 lit. b DSGVO. Die
            Nachrichten liegen in der Datenbank bei Supabase (Projektstandort Frankfurt am Main, EU; siehe
            Abschnitt 2), werden nach der Beantwortung gelöscht und spätestens nach 90 Tagen automatisch
            entfernt. Ich antworte dir per E-Mail über mein Postfach bei Google (siehe oben).
          </p>

          <h2>11. Cookies</h2>
          <p>
            Diese Website verwendet technisch notwendige Session-Cookies für den Adminbereich (§ 25 Abs. 2
            Nr. 2 TDDDG) sowie die Cookies der Einwilligungsabfrage von Google, die deine Auswahl speichern.
            Nach deiner Einwilligung kommen Cookies von Google Analytics und Google AdSense hinzu (siehe
            Abschnitte 4–6).
          </p>

          <h2>12. Deine Rechte</h2>
          <p>Du hast jederzeit das Recht auf:</p>
          <ul>
            <li>Auskunft über deine gespeicherten Daten (Art. 15 DSGVO)</li>
            <li>Berichtigung unrichtiger Daten (Art. 16 DSGVO)</li>
            <li>Löschung deiner Daten (Art. 17 DSGVO)</li>
            <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
            <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
            <li>Widerspruch gegen die Verarbeitung (Art. 21 DSGVO)</li>
            <li>Widerruf einer erteilten Einwilligung (Art. 7 Abs. 3 DSGVO)</li>
          </ul>
          <p>
            Schreib mir dazu einfach eine E-Mail an goldene.rezepte@gmail.com.
          </p>

          <h2>13. Beschwerderecht</h2>
          <p>
            Du hast das Recht, dich bei einer Datenschutz-Aufsichtsbehörde zu beschweren, insbesondere in
            dem Land bzw. Bundesland deines Wohnsitzes.
          </p>

          <h2>14. Aktualität dieser Datenschutzerklärung</h2>
          <p>Stand: 18. Dezember 2026</p>
        </div>

        <Link href="/" className="btn btn-outline" style={{ marginTop: "2rem" }}>
          ← Zurück zur Startseite
        </Link>
      </div>

      <footer>
        <div className="footer-bottom" style={{ maxWidth: "1200px", margin: "0 auto", textAlign: "center" }}>
          © {new Date().getFullYear()} GoldeneRezepte · <CookieSettingsLink />
        </div>
        <ImageNote />
      </footer>
    </>
  );
}
