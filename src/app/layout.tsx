import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Goldene Rezepte für jeden Tag",
  description: "Traditionelle und moderne deutsche Rezepte für jeden Tag.",
  other: {
    "p:domain_verify": "72810a5c8113459637fa5b5c6cb06786",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          // Google's CMP (AdSense Privacy & messaging) only shows its consent
          // message in the EEA, UK and CH and sends the consent update there.
          // Elsewhere no CMP runs, so a global 'denied' default would never
          // be lifted and GA4 would receive no data.
          gtag('consent', 'default', {
            ad_storage: 'granted',
            analytics_storage: 'granted',
            ad_user_data: 'granted',
            ad_personalization: 'granted'
          });
          gtag('consent', 'default', {
            ad_storage: 'denied',
            analytics_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            wait_for_update: 500,
            region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']
          });
        `}} />
        {/*
          Google Analytics 4.
          Basic Consent Mode (Standard seit 21.12.2026, solange die Google-Einwilligungsabfrage nicht ausgespielt wird):
          gtag.js wird erst geladen, wenn Google Analytics
          eingewilligt wurde (consent update analytics_storage=granted) oder die Einwilligung nicht erforderlich ist
          (CONSENT_NOT_REQUIRED, z. B. außerhalb EWR/UK/CH). Der AdSense-Code und die Einwilligungsabfrage bleiben unverändert.
        */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function () {
            var ID = 'G-H6ER0HF6WJ';
            // Basic Consent Mode ist jetzt Standard: Analytics sendet erst nach gültiger Einwilligung.
            // Zum Zurücksetzen auf das alte Verhalten (gtag.js sofort laden) diese Zeile auf false setzen.
            var basic = true;
            var started = false;
            function start() {
              if (started) return;
              started = true;
              var s = document.createElement('script');
              s.async = true;
              s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
              document.head.appendChild(s);
              gtag('js', new Date());
              gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
            }
            if (!basic) { start(); return; }
            // Bei Widerruf der Einwilligung die Analytics-Cookies sofort entfernen (nur im Basic-Test).
            function clearGa() {
              var host = location.hostname, parts = host.split('.'), root = parts.slice(-2).join('.');
              var doms = ['', host, '.' + host, root, '.' + root];
              document.cookie.split(';').forEach(function (c) {
                var n = c.split('=')[0].trim();
                if (n === '_ga' || n.indexOf('_ga_') === 0 || n === '_gid' || n.indexOf('_gat') === 0) {
                  doms.forEach(function (d) {
                    document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
                  });
                }
              });
            }
            var dl = window.dataLayer, orig = dl.push;
            dl.push = function () {
              var r = orig.apply(dl, arguments);
              try {
                var a = arguments[0];
                if (a && a[0] === 'consent' && a[1] === 'update' && a[2]) {
                  if (a[2].analytics_storage === 'granted') start();
                  else if (a[2].analytics_storage === 'denied' && started) clearGa();
                }
              } catch (e) {}
              return r;
            };
            window.googlefc = window.googlefc || {};
            googlefc.callbackQueue = googlefc.callbackQueue || [];
            googlefc.callbackQueue.push({
              CONSENT_DATA_READY: function () {
                try {
                  if (googlefc.getConsentStatus() === googlefc.ConsentStatusEnum.CONSENT_NOT_REQUIRED) start();
                } catch (e) {}
              }
            });
          })();
        `}} />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4966616802535023"
          crossOrigin="anonymous"
        />
        {/* Google CMP (Funding Choices) explizit laden, damit der Einwilligungsdialog in EU/UK/CH sicher erscheint */}
        <script async src="https://fundingchoicesmessages.google.com/i/pub-4966616802535023?ers=1" />
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            function signalGooglefcPresent() {
              if (!window.frames['googlefcPresent']) {
                if (document.body) {
                  var iframe = document.createElement('iframe');
                  iframe.style = 'width: 0; height: 0; border: none; z-index: -1000; left: -1000px; top: -1000px;';
                  iframe.style.display = 'none';
                  iframe.name = 'googlefcPresent';
                  document.body.appendChild(iframe);
                } else {
                  setTimeout(signalGooglefcPresent, 0);
                }
              }
            }
            signalGooglefcPresent();
          })();
        `}} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
