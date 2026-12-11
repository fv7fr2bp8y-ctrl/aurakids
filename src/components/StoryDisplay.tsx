"use client";

import { termsUrl } from "@/lib/legal";
import { useEffect, useRef, useState } from "react";
import { requireAdult } from "@/lib/ageGate";
import ReportContent from "./ReportContent";
import Image from "next/image";
import type { StoryData } from "./StoryGenerator";
import { useStoryVoice, DEFAULT_VOICE } from "@/hooks/useStoryVoice";
import { t } from "@/lib/i18n";
import { Sparkle } from "./Icons";
import { sourceBucket } from "@/lib/source";
import { trackEvent } from "@/lib/analytics";
import { GoogleButton, useAccount, useSignInAvailable } from "./GoogleSignIn";

interface StoryDisplayProps {
  story: StoryData;
  lang?: string;
  onBack: () => void;
  onHome: () => void;
  // Shown under "The End" to families without a subscription (variant A,
  // chosen by Spas 28.11.2026). Paying goes through the generator's checkout.
  offer?: StoryOffer;
}

export interface StoryOffer {
  month: string;      // formatted, e.g. "4,99 €"
  year: string;       // "39,99 €"
  yearMonthly: string; // "3,33 €"
  paying: boolean;
  error: string;
  onStart: (plan: "year" | "month") => void;
  // Called once when the offer card comes into view (the /koleda counters).
  onSeen?: () => void;
  // One-time gift story (30.11.2026); when set it replaces the subscription card.
  gift?: { price: string; onBuy: (images: string[]) => void };
}

// Counts offer views and button presses in the server logs (no names, no
// addresses), so they can be counted even while the database is down.
function sendEvent(e: "offer_view" | "offer_click" | "gift_view" | "gift_click", plan?: string) {
  try {
    const body = JSON.stringify({ e, plan, s: sourceBucket() });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/ev", new Blob([body], { type: "application/json" }));
    else fetch("/api/ev", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
  } catch { /* never break the story */ }
}

// Gift story card (30.11.2026): keep this story forever, with Аура's voice,
// as a present for the grandparents. One payment, nothing renews.
function GiftCard({ offer, name, images }: { offer: StoryOffer; name: string; images: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const gift = offer.gift!;
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting)) {
        sendEvent("gift_view");
        trackEvent("gift_view");
        offer.onSeen?.();
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const buy = () => {
    sendEvent("gift_click");
    trackEvent("gift_click");
    gift.onBuy(images);
  };
  return (
    <div className="offer gift-offer" ref={ref}>
      <span className="offer-eyebrow">Подарък за Коледа</span>
      <h3>Запази приказката на {name} завинаги</h3>
      <ul>
        {["Цялата приказка, разказана от Аура", "Гласът като MP3, за слушане и без интернет", "Връзка, която да изпратиш на баба и дядо", "Текстът и картинките, готови за печат"].map((x) => (
          <li key={x}><span aria-hidden="true"><Sparkle size={14} /></span>{x}</li>
        ))}
      </ul>
      <div className="offer-price">
        <span className="big">{gift.price}</span>
        <span className="per">веднъж, без абонамент</span>
      </div>
      <button type="button" className="cta" onClick={buy} disabled={offer.paying}>
        {offer.paying ? "…" : `🎁 Вземи я за ${gift.price}`}
      </button>
      <p className="offer-note">
        Плащаш веднъж. Нищо не се подновява. <a href="/usloviya">Условия</a>
      </p>
      {offer.error && <p className="offer-err">{offer.error}</p>}
      <div className="gift-or"><span>или</span></div>
      <button type="button" className="gift-trial" onClick={() => offer.onStart("year")} disabled={offer.paying}>
        Нова приказка всяка вечер: 7 дни безплатно
      </button>
      <p className="offer-note">Само с имейл, без карта. После {offer.year} на година, ако добавиш карта.</p>
    </div>
  );
}

function OfferCard({ offer, name, lang }: { offer: StoryOffer; name: string; lang: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((x) => x.isIntersecting)) {
        sendEvent("offer_view");
        trackEvent("offer_view");
        offer.onSeen?.();
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const start = (plan: "year" | "month") => {
    sendEvent("offer_click", plan);
    trackEvent("offer_click", { plan });
    offer.onStart(plan);
  };
  return (
    <div className="offer" ref={ref}>
      <span className="offer-eyebrow">{t(lang, "offerEyebrow")}</span>
      <h3>{t(lang, "offerTitle").replace("{name}", name)}</h3>
      <ul>
        {(["offerB1", "offerB2", "offerB3", "offerB4"] as const).map((k) => (
          <li key={k}><span aria-hidden="true"><Sparkle size={14} /></span>{t(lang, k)}</li>
        ))}
      </ul>
      <div className="offer-price">
        <span className="big">{offer.yearMonthly}</span>
        <span className="per">{t(lang, "perMonth")}</span>
        <span className="offer-badge">{t(lang, "yearBadge")}</span>
      </div>
      <p className="offer-sub">
        {t(lang, "offerOnceYear").replace("{y}", offer.year)}
        <br />
        <button type="button" className="offer-month" onClick={() => start("month")} disabled={offer.paying}>
          {t(lang, "offerOrMonth").replace("{m}", offer.month)}
        </button>
      </p>
      <button type="button" className="cta" onClick={() => start("year")} disabled={offer.paying}>
        {offer.paying ? "…" : t(lang, "trialCta")}
      </button>
      <p className="offer-note">
        {t(lang, "offerNote")} <a href={termsUrl(lang)}>{t(lang, "terms")}</a>
      </p>
      {offer.error && <p className="offer-err">{offer.error}</p>}
    </div>
  );
}

function useIllustration(prompt: string | undefined) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!prompt) return;
    setLoading(true);
    fetch("/api/generate-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    })
      .then((r) => r.json())
      .then((d) => d.url && setUrl(d.url))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [prompt]);

  return { url, loading };
}

function fmtTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
}

const VOICES = [
  { id: "Schedar", name: "Аура", desc: "Топъл, спокоен" },
  { id: "Kore", name: "Мира", desc: "Ясен, женски" },
  { id: "Aoede", name: "Лина", desc: "Мек, приказен" },
  { id: "Leda", name: "Ния", desc: "Млад, нежен" },
  { id: "Charon", name: "Борис", desc: "Дълбок, мъжки" },
  { id: "Puck", name: "Тео", desc: "Закачлив" },
];

export default function StoryDisplay({ story, lang: langProp, onBack, onHome, offer }: StoryDisplayProps) {
  const lang = langProp || story.language || "bg";
  const account = useAccount();
  const canSignIn = useSignInAvailable();
  const [justSaved, setJustSaved] = useState(false);
  const [voice, setVoice] = useState(DEFAULT_VOICE);
  const [voiceMenu, setVoiceMenu] = useState(false);
  const fullStoryText = story.voiceText || `${story.title}.\n\n${story.story}`;
  const sv = useStoryVoice(fullStoryText, voice, lang);
  // Record the whole story in the background as soon as it is open, so the
  // play button usually starts at once.
  const { record } = sv;
  useEffect(() => { record(); }, [record]);
  const { url: heroUrl, loading: heroLoading } = useIllustration(story.imagePrompts?.[0]);
  const voiceName = VOICES.find((v) => v.id === voice)?.name ?? "Аура";

  const paragraphs = story.story
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean);

  // Two extra in-story illustrations
  const { url: midUrl, loading: midLoading } = useIllustration(story.imagePrompts?.[1]);
  const { url: endImgUrl, loading: endImgLoading } = useIllustration(story.imagePrompts?.[2]);

  const handlePrint = () => window.print();
  const handleCopy = () => {
    navigator.clipboard.writeText(`${story.title}\n\n${story.story}`).catch(() => {});
  };
  const handleShare = async () => {
    if (!(await requireAdult(lang || "bg"))) return;
    const shareData = {
      title: story.title,
      text: `Виж приказката „${story.title}" — създадена специално за ${story.childName} с AuraKids ✨`,
      url: typeof window !== "undefined" ? window.location.origin : "https://aurakids.fun",
    };
    try {
      if (navigator.share) await navigator.share(shareData);
      else { await navigator.clipboard.writeText(`${shareData.text}\n${shareData.url}`); }
    } catch { /* user cancelled */ }
  };

  // Split paragraphs into thirds for the two mid illustrations
  const third = Math.ceil(paragraphs.length / 3);
  const part1 = paragraphs.slice(0, third);
  const part2 = paragraphs.slice(third, third * 2);
  const part3 = paragraphs.slice(third * 2);

  function Illus({ url, loading, caption }: { url: string | null; loading: boolean; caption: string }) {
    return (
      <div className="story-illus">
        {url ? (
          <Image src={url} alt={caption} fill className="object-contain" unoptimized style={{ zIndex: 1 }} />
        ) : (
          <>
            <div className="stars" />
            {loading && (
              <svg className="animate-spin-ak" width="28" height="28" viewBox="0 0 24 24" fill="none" style={{ color: "rgba(255,255,255,0.7)", zIndex: 1 }}>
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
          </>
        )}
        {url && <div className="scap">{caption}</div>}
      </div>
    );
  }


  // The buttons under "The end": a new story, keep it with Google, report.
  const endActions = (
    <>
          <button className="cta" onClick={onBack}><Sparkle size={18} /> {t(lang, "newStoryBtn")}</button>
          {/* Variant C (29.11.2026): offer to keep the story on every device.
              04.12.2026: hidden while the gift is offered, because "keep it
              free with Google" sat right under "keep it forever for 4,99 €". */}
          {!canSignIn || offer?.gift ? null : !account ? (
            <div className="gsi-save">
              <b>{t(lang, "gSaveTitle").replace("{name}", story.childName)}</b>
              <span>{t(lang, "gSaveText")}</span>
              <GoogleButton lang={lang} onSignedIn={() => setJustSaved(true)} />
            </div>
          ) : justSaved ? (
            <p className="gsi-saved">✓ {t(lang, "gSaved")}</p>
          ) : null}
          <ReportContent kind="story" lang={lang} title={story.title} text={story.story}
            images={[heroUrl, midUrl, endImgUrl].filter((u): u is string => !!u)} />
    </>
  );
  return (
    <div className="reader-screen">
      {/* Illustration header */}
      <div className="reader-illus">
        {heroUrl ? (
          <>
            {/* The whole picture, never cropped; the sides are filled with a
                blurred copy so the wide header still looks full. */}
            <Image src={heroUrl} alt="" aria-hidden fill className="object-cover illus-bg" unoptimized style={{ zIndex: 0 }} />
            <Image src={heroUrl} alt={story.title} fill className="object-contain illus-fg" unoptimized style={{ zIndex: 1 }} />
          </>
        ) : (
          <>
            <div className="stars" />
            {heroLoading && (
              <svg className="animate-spin-ak" width="34" height="34" viewBox="0 0 24 24" fill="none" style={{ color: "rgba(255,255,255,0.7)", zIndex: 1 }}>
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
          </>
        )}

        <div className="reader-topbar">
          <button className="iconbtn" onClick={onHome} title="Начало">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="iconbtn" onClick={handleShare} title="Сподели">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
              </svg>
            </button>
            <button className="iconbtn" onClick={handleCopy} title="Копирай">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            </button>
            <button className="iconbtn" onClick={handlePrint} title="Печат">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
              </svg>
            </button>
          </div>
        </div>
        <div className="protect" />
      </div>

      {/* Content */}
      <div className="reader-content">
        <span className="chapter-tag">{t(lang, "storyFor")} {story.childName}</span>
        <h1 className="chapter-title">{story.title}</h1>
        <div className="prose">
          {part1.map((p, i) => (
            <p key={`a${i}`} className={i === 0 ? "drop" : undefined}>{p}</p>
          ))}
          {part2.length > 0 && (
            <Illus url={midUrl} loading={midLoading} caption={`${story.childName} ${t(lang, "midCaption")}`} />
          )}
          {part2.map((p, i) => (
            <p key={`b${i}`}>{p}</p>
          ))}
          {part3.length > 0 && (
            <Illus url={endImgUrl} loading={endImgLoading} caption={t(lang, "endCaption")} />
          )}
          {part3.map((p, i) => (
            <p key={`c${i}`}>{p}</p>
          ))}
        </div>

        <div className="endcard">
          <div className="ee" style={{ color: "var(--ak-gold)", display: "flex", justifyContent: "center" }}>
            <Sparkle size={40} />
          </div>
          <h4>{t(lang, "theEnd")}</h4>
          <p>{t(lang, "endText")} {story.childName}.</p>
          {!offer && endActions}
        </div>
        {/* 02.12.2026: the offer comes right after "The end", before the
            button for a new story, so a parent sees it without scrolling past. */}
        {offer && (offer.gift
          ? <GiftCard offer={offer} name={story.childName} images={[heroUrl, midUrl, endImgUrl].filter((u): u is string => !!u)} />
          : <OfferCard offer={offer} name={story.childName} lang={lang} />)}
        {offer && <div className="end-actions">{endActions}</div>}
      </div>

      {/* Voice player (variant B): a floating card with what is played and
          what is already recorded; the start plays while the rest records. */}
      <div className="vplayer">
        <div className="vplayer-card">
          <div className="vplayer-row">
            <button className="vplay" onClick={sv.toggle} aria-label={sv.status === "playing" ? t(lang, "pause") : t(lang, "tapToListen")}>
              {sv.status === "preparing" || sv.status === "buffering" ? (
                <svg className="animate-spin-ak" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : sv.status === "playing" ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
              )}
            </button>
            <div className="vmeta">
              <div className="vtitle">{t(lang, "readsFor").replace("{voice}", sv.voiceName || voiceName).replace("{name}", story.childName)}</div>
              <div className="vsub">
                {sv.status === "error" ? t(lang, "voiceError")
                  : sv.ready === 0 ? t(lang, "voicePreparing")
                  : sv.ready < sv.total ? t(lang, "voiceFirstReady")
                  : t(lang, "voiceAllReady")}
              </div>
            </div>
            {sv.status === "playing" ? (
              <div className="vwave" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
            ) : !sv.voiceName && (
              /* Voice choice only where the voice can change (free voice) */
              <div className="voicechip-wrap">
                {voiceMenu && (
                  <>
                    <div className="voicechip-backdrop" onClick={() => setVoiceMenu(false)} />
                    <div className="voicechip-menu">
                      {VOICES.map((v) => (
                        <button key={v.id} className={v.id === voice ? "on" : ""}
                          onClick={() => { setVoice(v.id); setVoiceMenu(false); }}>
                          <span className="vname">{v.name}</span>
                          <span className="vdesc">{v.desc}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <button className="voicechip dark" onClick={() => setVoiceMenu((m) => !m)} aria-label={t(lang, "voiceLabel")}>
                  <span className="voicechip-name">{voiceName}</span>
                  <svg className="voicechip-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"
                    style={{ transform: voiceMenu ? "rotate(180deg)" : "none", transition: "transform .2s" }}>
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
              </div>
            )}
          </div>
          <div className="vbar" aria-hidden="true">
            <i className="rec" style={{ width: `${Math.min(100, (sv.recordedSec / Math.max(1, sv.estTotal)) * 100)}%` }} />
            <i className="play" style={{ width: `${Math.min(100, (sv.played / Math.max(1, sv.estTotal)) * 100)}%` }} />
          </div>
          <div className="vtimes">
            <span>{fmtTime(sv.played)}</span>
            <span>{sv.ready < sv.total
              ? t(lang, "voiceRecorded").replace("{a}", fmtTime(sv.recordedSec)).replace("{b}", fmtTime(sv.estTotal))
              : fmtTime(sv.estTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
