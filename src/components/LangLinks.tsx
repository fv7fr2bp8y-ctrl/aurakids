import { LANG_NAMES, PATHS } from "@/lib/intlPages";

// Plain links from the Bulgarian pages to the story pages in the other four
// languages (01.12.2026), so visitors and Google find them. No automatic
// redirect by browser language. Shown under the two doors (variant 1).
const OTHER = ["en", "de", "fr", "ru"] as const;
const FLAG = { en: "🇬🇧", de: "🇩🇪", fr: "🇫🇷", ru: "🇷🇺" } as const;

export default function LangLinks() {
  return (
    <nav className="langlinks langlinks-hero" aria-label="Other languages">
      <span className="langlinks-lbl">🌍</span>
      {OTHER.map((l) => (
        <a key={l} href={PATHS.main[l]} hrefLang={l} lang={l}>
          <span aria-hidden="true">{FLAG[l]} </span>{LANG_NAMES[l]}
        </a>
      ))}
    </nav>
  );
}
