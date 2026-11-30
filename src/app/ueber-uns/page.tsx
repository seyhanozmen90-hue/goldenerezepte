import type { Metadata } from "next";
import Link from "next/link";
import NavBar from "@/components/NavBar";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import ImageNote from "@/components/ImageNote";

export const metadata: Metadata = {
  title: "Über uns – GoldeneRezepte",
  description: "Hallo, ich bin Seyhan – hier erfährst du, wer hinter GoldeneRezepte steckt und woher meine Rezepte kommen.",
};

export default function UeberUns() {
  return (
    <>
      <NavBar />

      {/* Hero */}
      <div
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.9) 100%), url('https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1600') center/cover no-repeat",
          padding: "6rem 2rem",
          textAlign: "center",
        }}
      >
        <h1 style={{ fontSize: "clamp(2rem,5vw,3.5rem)", fontWeight: 700, color: "#fff", marginBottom: "1rem" }}>
          Über <em style={{ color: "var(--gold)", fontStyle: "italic" }}>GoldeneRezepte</em>
        </h1>
        <p style={{ color: "#c8bfb0", fontFamily: "system-ui, sans-serif", maxWidth: "560px", margin: "0 auto", fontSize: "1.1rem", lineHeight: 1.7 }}>
          Goldene Rezepte für jeden Tag – von Generation zu Generation weitergegeben.
        </p>
      </div>

      <div className="container section" style={{ maxWidth: "820px" }}>
        {/* Autor */}
        <div style={{ marginBottom: "4rem" }}>
          <h2 className="section-title">Hallo, ich bin Seyhan!</h2>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "var(--muted)", lineHeight: 1.85, marginTop: "1.5rem", fontSize: "1rem" }}>
            Hinter GoldeneRezepte stecke ich. Ich koche und backe leidenschaftlich gern – die ersten
            Handgriffe habe ich bei meiner Mutter in der Küche gelernt. Später kam meine Begeisterung
            für die deutsche Hausmannskost dazu, die ich seitdem mit viel Freude nachkoche.
          </p>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "var(--muted)", lineHeight: 1.85, marginTop: "1rem", fontSize: "1rem" }}>
            So ist meine Küche eine Mischung aus zwei Welten: türkische Wurzeln, in denen ein reich
            gedeckter Tisch für Familie und Gäste selbstverständlich ist, und deutsche Hausmannskost,
            die ich über die Jahre lieben gelernt habe. Deshalb findest du hier neben Kuchen, Aufläufen
            und Suppen auch Rezepte wie{" "}
            <Link href="/rezepte/fluffige-ballon-pfannkuchen-pi-i-aussen-knusprig-innen-luftig" style={{ color: "var(--gold)" }}>
              Pişi
            </Link>
            , die fluffigen türkischen Ballon-Pfannkuchen.
          </p>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "var(--muted)", lineHeight: 1.85, marginTop: "1rem", fontSize: "1rem" }}>
            Mir ist wichtig, dass jedes Rezept einfach nachzukochen ist – mit Zutaten, die du leicht
            bekommst. Zu vielen Rezepten schreibe ich dir außerdem Tipps, Variationen und Antworten auf
            häufige Fragen.
          </p>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "var(--muted)", lineHeight: 1.85, marginTop: "1rem", fontSize: "1rem" }}>
            Viel Freude beim Nachkochen!
            <br />
            <em style={{ color: "var(--gold)" }}>Seyhan</em>
          </p>
        </div>

        {/* Mission */}
        <div style={{ marginBottom: "4rem" }}>
          <h2 className="section-title">Worum es hier geht</h2>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "var(--muted)", lineHeight: 1.85, marginTop: "1.5rem", fontSize: "1rem" }}>
            GoldeneRezepte ist aus einer einfachen Idee entstanden: Rezepte, die im Alltag
            funktionieren, an einem Ort zu sammeln. Von herzhaften Hausmannsgerichten über Suppen
            und Aufläufe bis zu Kuchen und Desserts – ohne komplizierte Technik und ohne Zutaten,
            die man lange suchen muss. Es sind Klassiker und beliebte Hausrezepte, die ich nachkoche,
            anpasse und ausführlich erkläre.
          </p>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "var(--muted)", lineHeight: 1.85, marginTop: "1rem", fontSize: "1rem" }}>
            Zu jedem Rezept findest du genaue Mengenangaben, Zeiten, Schritt-für-Schritt-Anleitungen
            sowie Tipps, Variationen und Antworten auf häufige Fragen – damit es dir gelingt, egal ob
            du gerade erst anfängst oder schon lange in der Küche stehst. Wenn etwas unklar ist,
            schreib mir gern über die <Link href="/kontakt" style={{ color: "var(--gold)" }}>Kontaktseite</Link>.
          </p>
        </div>

        {/* Bilder */}
        <div style={{ marginBottom: "4rem" }}>
          <h2 className="section-title">Zu den Bildern</h2>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "var(--muted)", lineHeight: 1.85, marginTop: "1.5rem", fontSize: "1rem" }}>
            Die Bilder auf dieser Seite zeigen, wie ein Gericht aussehen kann, und sind als
            Serviervorschlag gedacht. Die Rezepte, Mengen und Zeiten sind für die Küche zu Hause
            gedacht. Am schönsten wäre es, wenn auch du deine Version zeigst: Wenn du ein Rezept
            nachgekocht hast, schick uns dein Foto – wir veröffentlichen es mit deiner Erlaubnis
            auf der Seite. Am liebsten als Kommentar auf{" "}
            <a
              href="https://www.facebook.com/profile.php?id=61588997481232"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--gold)" }}
            >
              meiner Facebook-Seite
            </a>
            .
          </p>
        </div>

        {/* Werte */}
        <h2 className="section-title" style={{ marginBottom: "2rem" }}>Was mir wichtig ist</h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
            gap: "1.5rem",
            marginBottom: "4rem",
          }}
        >
          {[
            { icon: "🏡", title: "Hausmannskost", text: "Bewährte Alltagsrezepte aus der deutschen und türkischen Küche." },
            { icon: "📖", title: "Einfachheit", text: "Klare Anleitungen, verständliche Zutaten – für jeden nachkochbar." },
            { icon: "🌿", title: "Qualität", text: "Genaue Mengen, klare Zeiten und Tipps zu jedem Rezept." },
            { icon: "❤️", title: "Leidenschaft", text: "Kochen ist mehr als Nahrung – es ist Kultur, Familie und Freude." },
          ].map(({ icon, title, text }) => (
            <div
              key={title}
              style={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius)",
                padding: "1.75rem 1.5rem",
              }}
            >
              <div style={{ fontSize: "2rem", marginBottom: "0.75rem" }}>{icon}</div>
              <div style={{ fontWeight: 700, fontSize: "1rem", marginBottom: "0.5rem", color: "var(--text)" }}>{title}</div>
              <div style={{ fontFamily: "system-ui, sans-serif", fontSize: "0.88rem", color: "var(--muted)", lineHeight: 1.6 }}>{text}</div>
            </div>
          ))}
        </div>

        <div style={{ textAlign: "center" }}>
          <Link href="/rezepte" className="btn btn-primary">Rezepte entdecken</Link>
        </div>
      </div>

      <footer>
        <div className="footer-grid" style={{ maxWidth: "1200px", margin: "0 auto 3rem" }}>
          <div>
            <div className="footer-logo">GoldeneRezepte</div>
            <p className="footer-desc">Goldene Rezepte für jeden Tag.</p>
          </div>
          <div>
            <div className="footer-title">Info</div>
            <ul className="footer-links">
              <li><Link href="/ueber-uns">Über uns</Link></li>
              <li><Link href="/kontakt">Kontakt</Link></li>
              <li><Link href="/impressum">Impressum</Link></li>
              <li><Link href="/datenschutz">Datenschutz</Link></li>
              <li><CookieSettingsLink /></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom" style={{ maxWidth: "1200px", margin: "0 auto", textAlign: "center" }}>
          © {new Date().getFullYear()} GoldeneRezepte
        </div>
        <ImageNote />
      </footer>
    </>
  );
}
