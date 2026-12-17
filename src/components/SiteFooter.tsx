import Link from "next/link";
import CookieSettingsLink from "@/components/CookieSettingsLink";
import ImageNote from "@/components/ImageNote";

export default function SiteFooter() {
  return (
    <footer>
      <div className="footer-grid">
        <div>
          <div className="footer-logo">GoldeneRezepte</div>
          <p className="footer-desc">Schnell, einfach und lecker – Rezepte für jeden Tag.</p>
        </div>
        <div>
          <div className="footer-title">Info</div>
          <ul className="footer-links">
            <li><Link href="/ueber-uns">Über mich</Link></li>
            <li><Link href="/kontakt">Kontakt</Link></li>
            <li><Link href="/impressum">Impressum</Link></li>
            <li><Link href="/datenschutz">Datenschutz</Link></li>
            <li><CookieSettingsLink /></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">© {new Date().getFullYear()} GoldeneRezepte</div>
      <ImageNote />
    </footer>
  );
}
