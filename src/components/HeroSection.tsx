"use client";

import { useEffect, useState } from "react";
import LangLinks from "./LangLinks";
import Image from "next/image";
import { LANGS, t } from "@/lib/i18n";
import { Library as LibraryIcon, Sparkle, Comic as ComicIcon, Share as ShareIcon } from "./Icons";
import { soleFormat as buildSoleFormat } from "@/lib/appConfig";
import { shareApp } from "@/lib/share";
import { isNameClean } from "@/lib/nameFilter";

interface HeroSectionProps {
  lang: string;
  onLangChange: (l: string) => void;
  onStartStory: () => void;
  onStartComic: () => void;
  onOpenLibrary: () => void;
  onHome?: () => void;
  soleFormat?: "story" | "comic" | null;
  langLinks?: boolean;
  // 02.12.2026: the child's name first on the Bulgarian portal (most ad
  // visitors left the first screen without typing it).
  onStartWithName?: (name: string) => void;
}

const DOOR_PROMPTS = {
  story: "A cozy magical bedtime scene: a small child in starry pajamas sitting up in bed with a teddy bear, reading a glowing open storybook; a shimmering golden stream of magic rises from the pages into dreamy clouds holding a fairytale castle, a tiny sailing ship, a hot-air balloon and a friendly golden dragon; crescent moon and stars, star-lamp on the nightstand, rich purples and warm gold, soft dreamy night atmosphere",
  comic: "A thrilled child superhero mid-leap over city rooftops at sunset, cape flying, dynamic action pose, comic book energy with motion lines and bright bold colors, joyful adventurous expression, cinematic wide angle",
};

const ASSETS = "/brand"; // site pictures ship with the site (were in Supabase storage)
const DOOR_COVERS = {
  story: `${ASSETS}/door-story-card.webp`,
  comic: `${ASSETS}/door-comic.webp`, // 00-original-reference — hero over comic panels
};

function DoorImage({ kind }: { kind: "story" | "comic" }) {
  const [url, setUrl] = useState<string | null>(null);
  const [coverOk, setCoverOk] = useState(true);

  useEffect(() => {
    if (coverOk) return;
    fetch("/api/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: DOOR_PROMPTS[kind] }),
    })
      .then((r) => r.json())
      .then((d) => d.url && setUrl(d.url))
      .catch(() => {});
  }, [kind, coverOk]);

  return (
    <div className="door-img">
      {coverOk ? (
        <Image src={DOOR_COVERS[kind]} alt="" fill className="object-cover" unoptimized
          onError={() => setCoverOk(false)} />
      ) : (
        url && <Image src={url} alt="" fill className="object-cover" unoptimized />
      )}
    </div>
  );
}

function LangDropdown({ lang, onLangChange }: { lang: string; onLangChange: (l: string) => void }) {
  const [open, setOpen] = useState(false);
  const cur = LANGS.find((l) => l.id === lang) || LANGS[0];

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [open]);

  return (
    <div className="lang-dd" onClick={(e) => e.stopPropagation()}>
      <button className="lang-trigger" onClick={() => setOpen((o) => !o)} aria-label="Език">
        <span style={{ fontSize: 19 }}>{cur.flag}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
          strokeLinecap="round" strokeLinejoin="round" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="lang-menu">
          {LANGS.map((l) => (
            <button key={l.id} className={`lang-item ${l.id === lang ? "on" : ""}`}
              onClick={() => { onLangChange(l.id); setOpen(false); }}>
              <span style={{ fontSize: 18 }}>{l.flag}</span> {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HeroSection({ lang, onLangChange, onStartStory, onStartComic, onOpenLibrary, onHome, soleFormat: soleProp, langLinks = false, onStartWithName }: HeroSectionProps) {
  const soleFormat = soleProp !== undefined ? soleProp : buildSoleFormat;
  const [shared, setShared] = useState("");

  const doShare = async () => {
    const title = soleFormat === "comic" ? t(lang, "doorComicTitle") : t(lang, "doorStoryTitle");
    const res = await shareApp(`AuraKids · ${title}`, t(lang, "shareText"), undefined, lang);
    if (res) { setShared(res); setTimeout(() => setShared(""), 1800); }
  };

  return (
    <section className="ak-screen home-hero-bg">
      <div className="stars" />
      <div className="glow" style={{ width: 240, height: 240, background: "rgba(255,107,107,0.18)", top: 120, right: -60 }} />
      <div className="glow" style={{ width: 200, height: 200, background: "rgba(155,111,232,0.25)", top: 420, left: -70 }} />

      <div className="ak-col">
        {/* Nav */}
        <div className="home-nav">
          <button className="brandrow" onClick={onHome} aria-label="Начало"
            style={{ background: "none", border: "none", cursor: onHome ? "pointer" : "default", padding: 0 }}>
            <Image src={`${ASSETS}/logo-mark-v5.webp`} alt="AuraKids" width={56} height={56} unoptimized
              style={{ borderRadius: "50%", border: "1px solid rgba(255,255,255,0.18)" }} />
            <span className="wm">Aura<span className="wm-kids">Kids</span>{soleFormat && (
              <span className="wm-sub">{t(lang, soleFormat === "comic" ? "appTagComic" : "appTagStory")}</span>
            )}</span>
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button className="iconbtn" onClick={doShare} title={t(lang, "shareBtn")}>
              {shared ? <span style={{ fontSize: 15 }}>✓</span> : <ShareIcon size={17} />}
            </button>
            <LangDropdown lang={lang} onLangChange={onLangChange} />
          </div>
        </div>

        {soleFormat ? (
          /* Dedicated build: marketing hero + one big door */
          <div style={{ padding: "18px 0 40px" }}>
            <span className="badge-chip" data-rise style={{ animationDelay: ".05s" }}>
              {t(lang, "badge")}
            </span>

            <h1 className="hero-h1 solo" data-rise style={{ animationDelay: ".12s" }}>
              {t(lang, "h1a")}<br />{t(lang, "h1b")}<br />
              <span className="shimmer">{t(lang, "h1c")}</span>
            </h1>

            <p className="hero-sub" data-rise style={{ animationDelay: ".2s" }}>
              {soleFormat === "comic" ? t(lang, "subComic") : t(lang, "sub")}
            </p>

            <div data-rise style={{ animationDelay: ".28s", marginTop: 26 }}>
              <button className={`app-door door-${soleFormat} door-solo`}
                onClick={soleFormat === "comic" ? onStartComic : onStartStory}>
                <DoorImage kind={soleFormat} />
                <span className="door-title">{t(lang, soleFormat === "comic" ? "doorComicTitle" : "doorStoryTitle")}</span>
                <span className="door-desc">{t(lang, soleFormat === "comic" ? "doorComicDesc" : "doorStoryDesc")}</span>
                <span className="door-cta">
                  {soleFormat === "comic" ? <ComicIcon size={18} /> : <Sparkle size={18} />}
                  &nbsp;{t(lang, soleFormat === "comic" ? "doorComicCtaFull" : "doorStoryCtaFull")}
                </span>
              </button>
            </div>

            <button className="cta ghost" data-rise onClick={onOpenLibrary}
              style={{ animationDelay: ".34s", marginTop: 14, height: 48 }}>
              <LibraryIcon size={18} /> {t(lang, "libTitle")}
            </button>

            <div className="micro" data-rise style={{ animationDelay: ".4s" }}>
              <span>{t(lang, "micro1")}</span><span className="dot">·</span>
              <span>{t(lang, "micro2")}</span><span className="dot">·</span>
              <span>{t(lang, "micro3")}</span>
            </div>


            <a href="/privacy" style={{ display: "block", marginTop: 22, fontSize: 12, color: "rgba(255,255,255,0.35)", textDecoration: "underline" }}>
              {t(lang, "privacy")}
            </a>
          </div>
        ) : (
          /* Combined portal — matches the Comic Studio "Home" design 1:1 */
          <div className="portal-body">
            <h1 className="hero-h1 portal-h1" data-rise style={{ animationDelay: ".1s" }}>
              {t(lang, "h1a")} {t(lang, "h1b")} <span className="shimmer">{t(lang, "h1c")}</span>
            </h1>
            {onStartWithName ? <NameFirst onStart={onStartWithName} /> : (
              <p className="hero-sub" data-rise style={{ animationDelay: ".18s" }}>
                {t(lang, "subPortal")}
              </p>
            )}

            <div className="portal-doors" data-rise style={{ animationDelay: ".26s" }}>
              <button className="portal-door" onClick={onStartStory}>
                <div className="portal-door-img pos-bottom"><DoorImage kind="story" /><span className="portal-fade" /></div>
                <div className="portal-door-foot">
                  <div style={{ minWidth: 0 }}>
                    <span className="door-title">{t(lang, "doorStoryTitle")}</span>
                    <span className="door-desc" style={{ display: "block" }}>{t(lang, "doorStoryDesc")}</span>
                  </div>
                  <span className="portal-arrow"><ArrowRight /></span>
                </div>
              </button>
              <button className="portal-door" onClick={onStartComic}>
                <div className="portal-door-img pos-top"><DoorImage kind="comic" /><span className="portal-fade" /></div>
                <div className="portal-door-foot">
                  <div style={{ minWidth: 0 }}>
                    <span className="door-title">{t(lang, "doorComicTitle")}</span>
                    <span className="door-desc" style={{ display: "block" }}>{t(lang, "doorComicDesc")}</span>
                  </div>
                  <span className="portal-arrow"><ArrowRight /></span>
                </div>
              </button>
            </div>
            {langLinks && <LangLinks />}
          </div>
        )}
      </div>
    </section>
  );
}

function NameFirst({ onStart }: { onStart: (name: string) => void }) {
  const [name, setName] = useState("");
  const clean = isNameClean(name);
  const shown = clean ? name.trim() : "";
  const go = () => { if (name.trim() && !clean) return; onStart(shown); };
  return (
    <div className="name-first" data-rise style={{ animationDelay: ".18s" }}>
      <label htmlFor="nf-name">Как се казва детето?</label>
      <input id="nf-name" type="text" value={name} maxLength={20} placeholder="Името на детето"
        autoComplete="off" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} />
      {name.trim() && !clean && <p className="name-first-err">Избери друго име, моля.</p>}
      <button type="button" onClick={go}>✨ {shown ? `Направи приказка за ${shown}` : "Направи приказка за детето си"}</button>
      <small>Безплатно · Без регистрация</small>
    </div>
  );
}

function ArrowRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
