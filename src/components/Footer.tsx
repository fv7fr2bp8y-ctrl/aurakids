import AuraLogo from "./AuraLogo";
import { privacyUrl, termsUrl } from "@/lib/legal";
import { t } from "@/lib/i18n";

// Two weeks with ONIRA's series about great people, then back to the general
// link by itself (asked for on 21.12.2026).
const ONIRA_SERIES_UNTIL = Date.parse("2027-01-05T00:00:00+02:00");
const oniraLink = () => Date.now() < ONIRA_SERIES_UNTIL
  ? { href: "https://onira.llc/series/velikite/", text: "ONIRA: всеки ден нов човек, който промени света" }
  : { href: "https://onira.llc/", text: "ONIRA: уроци и приказки за слушане на български" };

export default function Footer({ lang, onira = false }: { lang: string; onira?: boolean }) {
  return (
    <footer className="py-16 px-6" style={{ background: "#0F0520", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="max-w-5xl mx-auto flex flex-col items-center text-center">
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-3 mb-4" aria-label="Начало"
          style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          <AuraLogo size={32} />
          <span className="text-xl font-bold text-white tracking-tight">AuraKids</span>
        </button>
        <p className="text-sm mb-2 max-w-xs" style={{ color: "rgba(255,255,255,0.35)", lineHeight: 1.7 }}>
          {t(lang, "footerTagline")}
        </p>
        <p className="text-xs" style={{ color: "rgba(255,255,255,0.15)" }}>
          © 2026 AuraKids · aurakids.fun · {t(lang, "footerRights")}
        </p>
        <div className="text-xs mt-3" style={{ display: "flex", gap: 14 }}>
          <a href={privacyUrl(lang)} style={{ color: "rgba(255,255,255,0.4)", textDecoration: "underline" }}>{t(lang, "privacy")}</a>
          <a href={termsUrl(lang)} style={{ color: "rgba(255,255,255,0.4)", textDecoration: "underline" }}>{lang === "de" ? "Impressum und Bedingungen" : t(lang, "termsLink")}</a>
        </div>
        {/* Our other site, for parents (21.12.2026). Only where the page asks for
            it: never on pages the Google Play apps open (Families Policy). */}
        {onira && (
          <p className="text-xs mt-3">
            <a href={oniraLink().href} style={{ color: "rgba(255,255,255,0.4)", textDecoration: "underline" }}>{oniraLink().text}</a>
          </p>
        )}
      </div>
    </footer>
  );
}
