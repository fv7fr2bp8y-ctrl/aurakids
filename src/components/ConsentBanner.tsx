"use client";

import { useEffect, useState } from "react";
import { GA_ID, CONSENT_KEY } from "@/lib/analytics";
import { cookiesUrl } from "@/lib/legal";
import { isStoreApp } from "@/lib/demo";

const TEXT = {
  bg: { label: "Бисквитки", p: "Ползваме бисквитки от Google, за да знаем кои реклами водят родители до приказките. Сайтът работи същото и без тях.", more: "Повече", no: "Отказвам", yes: "Приемам" },
  en: { label: "Cookies", p: "We use Google cookies to learn which ads bring parents to the stories. The site works the same without them.", more: "More", no: "Decline", yes: "Accept" },
  de: { label: "Cookies", p: "Wir verwenden Cookies von Google, um zu sehen, welche Anzeigen Eltern zu den Geschichten führen. Die Website funktioniert auch ohne sie genauso.", more: "Mehr", no: "Ablehnen", yes: "Akzeptieren" },
  fr: { label: "Cookies", p: "Nous utilisons des cookies de Google pour savoir quelles annonces amènent les parents vers les histoires. Le site fonctionne aussi bien sans eux.", more: "En savoir plus", no: "Refuser", yes: "Accepter" },
  ru: { label: "Cookies", p: "Мы используем cookies Google, чтобы знать, какая реклама приводит родителей к сказкам. Сайт работает так же и без них.", more: "Подробнее", no: "Отказаться", yes: "Принять" },
};

// Asks once whether we may use Google's cookies (to know which ads bring
// parents). Both buttons are equal; the site works the same either way.
export default function ConsentBanner({ lang }: { lang: keyof typeof TEXT }) {
  const x = TEXT[lang];
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!GA_ID || isStoreApp()) return;
    try {
      if (!localStorage.getItem(CONSENT_KEY)) setShow(true);
    } catch { /* storage blocked: don't ask, don't track */ }
  }, []);

  const choose = (v: "granted" | "denied") => {
    try { localStorage.setItem(CONSENT_KEY, v); } catch { /* ignore */ }
    if (v === "granted") (window as unknown as { akLoadGtag?: () => void }).akLoadGtag?.();
    setShow(false);
  };

  if (!show) return null;
  return (
    <div className="consent" role="dialog" aria-live="polite" aria-label={x.label}>
      <p>
        {x.p} <a href={cookiesUrl(lang)}>{x.more}</a>
      </p>
      <div className="consent-btns">
        <button onClick={() => choose("denied")}>{x.no}</button>
        <button onClick={() => choose("granted")}>{x.yes}</button>
      </div>
    </div>
  );
}
