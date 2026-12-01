"use client";
/* eslint-disable @next/next/no-img-element -- small static JPGs, already sized */

import { useEffect, useRef, useState } from "react";
import StoryGenerator from "@/components/StoryGenerator";
import { isNameClean } from "@/lib/nameFilter";
import { captureSource } from "@/lib/source";
import { XMAS, type IntlLang } from "@/lib/intlPages";
import "./koleda.css";

// The interactive parts of the search pages in other languages (01.12.2026).
// The page text is rendered on the server; only these pieces run in the
// browser. Starting a story opens the story maker over the page, in the
// page's language, and remembers that language for the rest of the app.

function useSetLang(lang: IntlLang) {
  useEffect(() => {
    document.documentElement.lang = lang;
    captureSource();
  }, [lang]);
}

function Maker({ lang, preset, onClose }: { lang: IntlLang; preset?: { name: string; theme: { id: string; label: string; description: string } }; onClose: () => void }) {
  useEffect(() => {
    try { localStorage.setItem("ak-lang", lang); } catch { /* storage blocked */ }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => { document.body.style.overflow = prev; };
  }, [lang]);
  return (
    <div className="intl-maker">
      <main className="flex flex-col min-h-screen">
        <StoryGenerator format="story" lang={lang} onLangChange={() => {}} preset={preset} onBack={onClose} onHome={onClose} />
      </main>
    </div>
  );
}

// Main page: one button that opens the story maker at its first step.
export function IntlTry({ lang, label, className = "kl-cta gold" }: { lang: IntlLang; label: string; className?: string }) {
  const [open, setOpen] = useState(false);
  useSetLang(lang);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>{label}</button>
      {open && <Maker lang={lang} onClose={() => setOpen(false)} />}
    </>
  );
}

// Christmas page: the name first, the story title follows it (as on /koleda).
export function IntlXmas({ lang }: { lang: IntlLang }) {
  const x = XMAS[lang];
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  useSetLang(lang);
  const ok = isNameClean(name);
  const shown = ok ? name.trim() : "";
  const start = () => { if (name.trim() && !ok) return; setOpen(true); };
  return (
    <>
      <label className="kl-ask" htmlFor="intl-name">{x.ask}</label>
      <input id="intl-name" className="kl-input intl-input" type="text" value={name} maxLength={20}
        placeholder={x.placeholder} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && start()} />
      {name.trim() && !ok && <p className="kl-err">{x.badName}</p>}
      <div className="kl-book">
        <img src="/koleda/bell-2.jpg" alt="" />
        <div className="kl-book-txt">
          <small>{x.yourStory}</small>
          <b>{shown ? <span className="kl-book-name">{shown}</span> : x.someone}{x.storyEnd}</b>
          <p>{x.cardText}</p>
        </div>
      </div>
      <button type="button" className="kl-cta gold intl-cta" onClick={start}>{x.ctaName(shown)}</button>
      {open && <Maker lang={lang} preset={{ name: shown, theme: x.theme }} onClose={() => setOpen(false)} />}
    </>
  );
}

// "Listen to a sample": the picture with a play button and a thin progress bar.
export function IntlSample({ lang, tag, title, by, img, alt }: { lang: IntlLang; tag: string; title: string; by: string; img: string; alt: string }) {
  const au = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(19);
  const toggle = () => {
    const a = au.current;
    if (!a) return;
    if (!a.paused) { a.pause(); return; }
    a.play().catch(() => {});
  };
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  return (
    <div className="kl-sample">
      <button type="button" className="kl-sample-art" onClick={toggle} aria-label={title}>
        <img src={img} alt={alt} />
        <span className="kl-sample-tag">{tag}</span>
        <span className="kl-sample-pp" aria-hidden="true">
          {on
            ? <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zm8 0h4v14h-4z" /></svg>
            : <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>}
        </span>
      </button>
      <div className="kl-sample-row">
        <span><b>{title}</b> · {by}</span>
        <span className="kl-sample-time">{on || t > 0 ? fmt(t) : fmt(dur)}</span>
      </div>
      <div className="kl-audio-bar"><i style={{ width: `${dur ? (t / dur) * 100 : 0}%` }} /></div>
      <audio ref={au} src={`/intl/sample-${lang}.mp3`} preload="none"
        onPlay={() => setOn(true)} onPause={() => setOn(false)} onEnded={() => { setOn(false); setT(0); }}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration || 19)} />
    </div>
  );
}
