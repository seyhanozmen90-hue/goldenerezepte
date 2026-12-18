import type { Metadata } from "next";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import ImageNote from "@/components/ImageNote";

export const metadata: Metadata = {
  title: "Impressum – GoldeneRezepte",
  description: "Impressum und rechtliche Angaben von GoldeneRezepte.",
};

export default function Impressum() {
  return (
    <>
      <NavBar />

      <div className="container section" style={{ maxWidth: "700px" }}>
        <h1 className="section-title">Impressum</h1>
        <div className="legal-body">
          <h2>Angaben gemäß § 5 DDG</h2>
          <p>
            <strong style={{ color: "var(--text)" }}>Seyhan Özmen</strong><br />
            1847/3 Sokak No:26, Kat:3<br />
            Karşıyaka, Izmir<br />
            Türkei
          </p>

          <h2>Kontakt</h2>
          <p>E-Mail: goldene.rezepte@gmail.com</p>
          <p>
            Kontaktformular: <Link href="/kontakt" style={{ color: "var(--gold)" }}>goldene-rezepte.com/kontakt</Link>
          </p>

          <h2>Verantwortlich für den Inhalt</h2>
          <p>Seyhan Özmen (gemäß § 18 Abs. 2 MStV)</p>

          <h2>Haftung für Inhalte</h2>
          <p>
            Als Diensteanbieter bin ich für eigene Inhalte auf diesen Seiten nach den allgemeinen
            Gesetzen verantwortlich. Für übermittelte oder gespeicherte fremde Informationen besteht
            jedoch keine allgemeine Pflicht zur Überwachung. Sobald mir Rechtsverletzungen bekannt
            werden, entferne ich die betreffenden Inhalte umgehend.
          </p>

          <h2>Urheberrecht</h2>
          <p>
            Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten
            unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung
            und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der
            schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers.
          </p>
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
