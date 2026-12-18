"use client";

type GoogleFC = {
  callbackQueue?: Array<Record<string, () => void>>;
  showRevocationMessage?: () => void;
};

// Öffnet die Einwilligungsabfrage von Google (CMP) erneut, damit Besucher ihre
// Cookie-Auswahl jederzeit ändern oder widerrufen können. Stellt Google keine Abfrage bereit
// (z. B. solange die Website noch nicht freigegeben ist), führt der Link stattdessen zum
// Abschnitt „Einwilligung in Cookies“ der Datenschutzerklärung, statt ohne Wirkung zu bleiben.
export default function CookieSettingsLink({ style }: { style?: React.CSSProperties }) {
  function openSettings() {
    const w = window as unknown as { googlefc?: GoogleFC };
    w.googlefc = w.googlefc || {};
    w.googlefc.callbackQueue = w.googlefc.callbackQueue || [];
    let opened = false;
    const open = () => {
      if (opened) return;
      if (typeof w.googlefc?.showRevocationMessage === "function") {
        opened = true;
        w.googlefc.showRevocationMessage();
      }
    };
    w.googlefc.callbackQueue.push({ CONSENT_DATA_READY: open });
    window.setTimeout(() => {
      open();
      if (!opened) window.location.assign("/datenschutz#einwilligung");
    }, 1500);
  }

  return (
    <button
      type="button"
      onClick={openSettings}
      style={{
        background: "none",
        border: "none",
        padding: 0,
        font: "inherit",
        color: "inherit",
        cursor: "pointer",
        textAlign: "left",
        ...style,
      }}
    >
      Cookie-Einstellungen
    </button>
  );
}
