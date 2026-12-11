import type { Metadata } from "next";
import { IntlSample, IntlTry, IntlXmas } from "@/components/IntlStart";
import {
  LANG_NAMES, OG_LOCALE, PATHS, TEXT, hreflang, playUrl,
  type IntlKind, type IntlLang,
} from "@/lib/intlPages";
import { privacyUrl, termsUrl } from "@/lib/legal";
import "./koleda.css";

// Search page in English, German, French or Russian (01.12.2026), rendered
// on the server so the whole text is in the HTML Google reads.

export function intlMetadata(lang: IntlLang, kind: IntlKind): Metadata {
  const tx = TEXT[kind][lang];
  const url = PATHS[kind][lang];
  const img = { url: "/koleda/bell-2.jpg", alt: tx.sampleTitle };
  return {
    title: tx.title,
    description: tx.description,
    alternates: { canonical: url, languages: hreflang(kind) },
    openGraph: { title: tx.title, description: tx.description, url, siteName: "AuraKids", locale: OG_LOCALE[lang], type: "website", images: [img] },
    twitter: { card: "summary_large_image", title: tx.title, description: tx.description, images: [img.url] },
  };
}

export default function IntlPage({ lang, kind }: { lang: IntlLang; kind: IntlKind }) {
  const tx = TEXT[kind][lang];
  const otherKind: IntlKind = kind === "main" ? "xmas" : "main";
  const langs = ["bg", "en", "de", "fr", "ru"] as const;
  return (
    <main className="kl intl" lang={lang}>
      <section className="kl-a kl-snow" id="start">
        <div className="kl-col">
          <a className="kl-brand" href={PATHS.main[lang]}>AuraKids</a>
          <h1 className="kl-a-h1">{tx.h1}<em>{tx.h1Em}</em>{tx.h1End}</h1>
          {kind === "main" ? (
            <>
              <p className="kl-lead">{tx.lead}</p>
              <IntlSample lang={lang} tag={tx.sampleTag} title={tx.sampleTitle} by={tx.sampleBy} img="/koleda/bell-2.jpg" alt="" />
              <IntlTry lang={lang} label={tx.cta} />
            </>
          ) : (
            <IntlXmas lang={lang} />
          )}
          <p className="kl-trust kl-trust-a">{tx.trust}</p>
          <a className="intl-play" href={playUrl(lang)} rel="noopener">▶ {tx.play}</a>
          {kind === "xmas" && (
            <IntlSample lang={lang} tag={tx.sampleTag} title={tx.sampleTitle} by={tx.sampleBy} img="/koleda/elves-2.jpg" alt="" />
          )}
          <div className="kl-gap" />
        </div>
      </section>

      <section className="kl-seo">
        <div className="kl-col">
          {tx.sections.map((s, i) => {
            const H = i === 0 ? "h2" : "h3";
            return (
              <div key={s.h}>
                <H>{s.h}</H>
                {s.steps && <ol className="intl-steps">{s.steps.map((st) => <li key={st}>{st}</li>)}</ol>}
                {s.p.map((p) => <p key={p}>{p}</p>)}
              </div>
            );
          })}
          <p className="intl-other">{tx.other.text} <a href={PATHS[otherKind][lang]}>{tx.other.label}</a></p>
          {kind === "main"
            ? <IntlTry lang={lang} label={tx.bottomCta} className="kl-cta gold intl-bottom" />
            : <a className="kl-cta gold intl-bottom" href="#start">{tx.bottomCta}</a>}
        </div>
      </section>

      <footer className="intl-foot">
        <div className="kl-col">
          <nav className="intl-langs" aria-label="Language">
            {langs.map((l) => l === lang
              ? <b key={l}>{LANG_NAMES[l]}</b>
              : <a key={l} href={PATHS[kind][l]} hrefLang={l} lang={l}>{LANG_NAMES[l]}</a>)}
          </nav>
          <p>{tx.footer}</p>
          <p className="intl-small">© 2026 AuraKids · aurakids.fun · <a href={privacyUrl(lang)}>{lang === "de" ? "Datenschutz" : "Privacy"}</a> · <a href={termsUrl(lang)}>{lang === "de" ? "Impressum und Bedingungen" : "Terms"}</a></p>
        </div>
      </footer>
    </main>
  );
}
