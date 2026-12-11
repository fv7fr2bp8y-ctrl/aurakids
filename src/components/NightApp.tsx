"use client";
/* eslint-disable @next/next/no-img-element -- small static JPGs, already sized */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import StoryGenerator from "@/components/StoryGenerator";
import Footer from "@/components/Footer";
import { NIKI_TEXT, type NightEvent } from "@/lib/nightStory";
import { getFamilyCode } from "@/lib/library";
import { isStoreApp } from "@/lib/demo";
import { isNameClean } from "@/lib/nameFilter";
import { trackEvent } from "@/lib/analytics";
import { captureSource, getSource, sourceBucket } from "@/lib/source";
import "./koleda.css";
import "./night.css";

// Bedtime landing page (08.12.2026, variant A chosen by Spas): one ready story
// and one Play button; the offer to make one with the child's name comes after.

const STORIES = [
  { id: "niki", title: "Ники и малката звезда", img: "/leka-nosht/niki-1.jpg", src: "/leka-nosht/niki.mp3", dur: 354 },
  { id: "mila", title: "Звънчето на Мила", img: "/leka-nosht/mila.jpg", src: "/leka-nosht/mila.mp3", dur: 372 },
  { id: "yana", title: "Писмото на Яна", img: "/leka-nosht/yana.jpg", src: "/leka-nosht/yana.mp3", dur: 349 },
] as const;

const THEME = {
  id: "night-star", label: "Малката звезда",
  description: "Тиха зимна приказка за лека нощ: детето намира паднала малка звезда, стопля я и с помощта на горски животни я връща на небето, а накрая спокойно заспива",
};

// Where the text shows the second and third pictures (paragraph numbers).
const PIC_MID = NIKI_TEXT.findIndex((p) => p.startsWith("Ники тръгна след зайчето"));
const PIC_END = NIKI_TEXT.findIndex((p) => p.startsWith("Над хълма светеше"));

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const PlayIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>;
const PauseIcon = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z" /></svg>;

export default function NightApp({ preview }: { preview: boolean }) {
  const au = useRef<HTMLAudioElement | null>(null);
  const sent = useRef<Set<string>>(new Set());
  const [cur, setCur] = useState(0);
  const [on, setOn] = useState(false);
  const [t, setT] = useState(0);
  const [begun, setBegun] = useState(false);
  const [ended, setEnded] = useState(false);
  const [lowForm, setLowForm] = useState(true);
  const [audioErr, setAudioErr] = useState(false);
  const [name, setName] = useState("");
  const [making, setMaking] = useState(false);
  const [plan, setPlan] = useState<"month" | "year">("month");
  const [paying, setPaying] = useState(false);
  const [payErr, setPayErr] = useState(false);
  const [store, setStore] = useState(false);
  const story = STORIES[cur];

  // Each event once per visit; the server also counts unique visitors per day.
  const count = (e: NightEvent) => {
    if (preview || sent.current.has(e)) return;
    sent.current.add(e);
    try {
      fetch("/api/nosht", {
        method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ e, s: sourceBucket() }),
      }).catch(() => {});
    } catch { /* counting must never break the page */ }
  };

  useEffect(() => {
    captureSource();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- known only in the browser
    setStore(isStoreApp());
    count("view");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per visit
  }, []);

  const toggle = (i: number) => {
    const a = au.current;
    if (!a) return;
    if (i === cur && !a.paused) { a.pause(); return; }
    if (i !== cur) {
      a.src = STORIES[i].src;
      setCur(i); setT(0);
    }
    setBegun(true); setEnded(false); setAudioErr(false);
    a.play().catch((err) => { if (err?.name !== "AbortError") setAudioErr(true); });
    // Title and picture on the phone's lock screen.
    if ("mediaSession" in navigator && typeof MediaMetadata !== "undefined") {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: STORIES[i].title, artist: "AuraKids", artwork: [{ src: STORIES[i].img, type: "image/jpeg" }],
      });
    }
  };
  const skip = (d: number) => {
    const a = au.current;
    if (a) a.currentTime = Math.max(0, Math.min(story.dur - 1, a.currentTime + d));
  };

  const nameOk = isNameClean(name);
  const shown = nameOk ? name.trim() : "";
  const make = () => {
    if (name.trim() && !nameOk) return;
    au.current?.pause();
    count("click");
    trackEvent("night_cta_click", { src: sourceBucket() });
    setCur(0); setT(0); setBegun(false); setEnded(false);
    setMaking(true);
    window.scrollTo(0, 0);
  };

  // Shared by the book screen after the end and by the section below the player.
  const nameForm = (
    <>
      <input className="kl-input" type="text" value={name} maxLength={20} placeholder="Името на детето" aria-label="Името на детето"
        onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && make()} />
      {name.trim() && !nameOk ? <p className="kl-err">Избери друго име, моля.</p> : null}
      <button type="button" className="kl-cta gold" onClick={make}>{shown ? `Направи приказката на ${shown}` : "Направи приказката"}</button>
      <p className="kl-trust">Първата е безплатна, без регистрация</p>
    </>
  );

  const subscribe = async () => {
    count("checkout");
    trackEvent("begin_checkout", { plan, currency: "EUR", value: plan === "year" ? 39.99 : 4.99 });
    au.current?.pause();
    setPaying(true); setPayErr(false);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: getFamilyCode(), plan, src: getSource().s, camp: getSource().c, lang: "bg", back: "/prikazki-za-leka-nosht" }),
      });
      const data = await res.json();
      if (data.url) { window.location.href = data.url; return; }
      setPayErr(true);
    } catch {
      setPayErr(true);
    } finally {
      setPaying(false);
    }
  };

  if (making) {
    return (
      <main className="flex flex-col min-h-screen">
        <StoryGenerator format="story" lang="bg" onLangChange={() => {}}
          preset={{ name, theme: THEME }} onEvent={count}
          onBack={() => setMaking(false)} onHome={() => setMaking(false)} />
      </main>
    );
  }

  return (
    <main className="kl nt">
      <section className="kl-a">
        <div className="kl-col">
          <Link className="kl-brand" href="/">AuraKids</Link>
          {ended ? (
            <div className="nt-end">
              <h1>Следващата приказка е за <em>{shown || "твоето дете"}</em></h1>
              <div className="nt-book">
                <img src="/leka-nosht/korica.jpg" alt="" />
                <div>
                  <small>Приказка за лека нощ</small>
                  <b className={!shown ? "empty" : shown.length > 9 ? "long" : undefined}>{shown || "Името на детето"}</b>
                  <small>AuraKids</small>
                </div>
              </div>
              {nameForm}
              <button type="button" className="nt-again" onClick={() => toggle(cur)}><PlayIcon />Чуй пак „{story.title}“</button>
            </div>
          ) : (
            <>
              <h1 className="kl-a-h1">Приказка за <em>лека нощ</em>.<br />Само я пусни.</h1>
              <div className="nt-art"><img src={story.img} alt={cur === 0 ? "Ники гледа падащата звезда през прозореца" : story.title} /></div>
              <div className="nt-title">
                <b>{story.title}</b>
                <span>Коледна приказка, разказана на глас</span>
              </div>
              {!begun ? (
                <>
                  <button type="button" className="kl-cta gold nt-play" onClick={() => toggle(0)}><PlayIcon />Пусни приказката</button>
                  <p className="kl-trust">6 минути · Безплатно · Без регистрация</p>
                </>
              ) : (
                <div className="nt-player">
                  <div className="kl-audio-bar"><i style={{ width: `${Math.min(100, (t / story.dur) * 100)}%` }} /></div>
                  <div className="kl-audio-row"><span>{fmt(t)}</span><span>{fmt(story.dur)}</span></div>
                  <div className="nt-ctrl">
                    <button type="button" onClick={() => skip(-15)} aria-label="15 секунди назад">−15</button>
                    <button type="button" className="pp" onClick={() => toggle(cur)} aria-label={on ? "Спри" : "Пусни"}>{on ? <PauseIcon /> : <PlayIcon />}</button>
                    <button type="button" onClick={() => skip(15)} aria-label="15 секунди напред">+15</button>
                  </div>
                  {audioErr && <p className="kl-err" role="alert">Звукът не тръгна. Провери интернета и опитай пак.</p>}
                </div>
              )}
            </>
          )}
          <audio ref={au} src={STORIES[0].src} preload="none"
            onPlay={() => setOn(true)} onPause={() => setOn(false)}
            onPlaying={() => {
              count("play");
              if (!sent.current.has(`ga-${story.id}`)) { sent.current.add(`ga-${story.id}`); trackEvent("night_play", { story: story.id, src: sourceBucket() }); }
            }}
            onError={() => { if (begun) setAudioErr(true); }}
            onEnded={() => {
              setOn(false); setEnded(true);
              // Bring the book into view, unless the parent is further down
              // (reading, or already typing the name there).
              const top = window.scrollY < window.innerHeight / 2;
              setLowForm(!top);
              if (top) window.scrollTo({ top: 0, behavior: "smooth" });
              count("end");
              trackEvent("night_end", { story: story.id, src: sourceBucket() });
            }}
            onTimeUpdate={(e) => { const s = e.currentTarget.currentTime; setT(s); if (s > story.dur / 2) count("half"); }} />
        </div>
      </section>

      <section className={ended && !lowForm ? "nt-make after" : "nt-make"}>
        <div className="kl-col">
          {(!ended || lowForm) && (
            <>
              <h2>А утре вечер героят да е <em>твоето дете</em>?</h2>
              <p className="kl-lead">Напиши името и ще направим нова приказка с него, с картинки и глас.</p>
              {nameForm}
            </>
          )}

          {/* No Stripe inside the Play apps. */}
          {!store && (
            <div className="nt-sub">
              <b>Нова приказка всяка вечер</b>
              <p>7 дни безплатно. Днес не плащаш нищо.</p>
              <div className="nt-plans" role="radiogroup" aria-label="План">
                <button type="button" role="radio" aria-checked={plan === "month"} onClick={() => setPlan("month")}><b>4,99 €</b>на месец</button>
                <button type="button" role="radio" aria-checked={plan === "year"} onClick={() => setPlan("year")}><b>39,99 €</b>на година</button>
              </div>
              <button type="button" className="nt-trial" onClick={subscribe} disabled={paying}>{paying ? "Отваряме плащането…" : "Започни 7 дни безплатно"}</button>
              <p className="nt-card">Само с имейл, без карта. След 7 дни решаваш дали да продължиш.</p>
              <p className="nt-note">Ако след 7 дни добавиш карта: {plan === "year" ? "39,99 € на година" : "4,99 € на месец"}. До 30 приказки на месец. <a href="/usloviya">Условия</a></p>
              {payErr && <p className="kl-err" role="alert">Плащането не се отвори. Опитай пак след малко.</p>}
            </div>
          )}
        </div>
      </section>

      <section className="nt-more">
        <div className="kl-col">
          <h2>Още приказки за слушане</h2>
          {STORIES.map((s, i) => i === 0 && cur === 0 ? null : (
            <button key={s.id} type="button" className="nt-row" onClick={() => toggle(i)} aria-label={`${i === cur && on ? "Спри" : "Пусни"} ${s.title}`}>
              <img src={s.img} alt="" loading="lazy" />
              <span><b>{s.title}</b>{i === cur && begun ? `${fmt(t)} от ${fmt(s.dur)}` : `${fmt(s.dur)} мин`}</span>
              <i>{i === cur && on ? <PauseIcon /> : <PlayIcon />}</i>
            </button>
          ))}
        </div>
      </section>

      <article className="nt-text">
        <div className="kl-col">
          <h2>Ники и малката звезда</h2>
          {NIKI_TEXT.map((p, i) => (
            <div key={i}>
              {i === PIC_MID && <img src="/leka-nosht/niki-2.jpg" alt="Ники върви по снежния хълм със зайче и сова" loading="lazy" />}
              {i === PIC_END && <img src="/leka-nosht/niki-3.jpg" alt="Ники в леглото гледа звездата през прозореца" loading="lazy" />}
              <p>{p}</p>
            </div>
          ))}
        </div>
      </article>
      <Footer lang="bg" />
    </main>
  );
}
