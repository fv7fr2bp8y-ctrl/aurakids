"use client";

import { useEffect, useRef, useState } from "react";
import { AGE_GATE_EVENT, failedThisSession, recordAge, type AgeGateRequest } from "@/lib/ageGate";

// The neutral age screen itself (see lib/ageGate). Mounted once in the root
// layout; opens when requireAdult() asks inside a Play app.

const TX: Record<string, { title: string; label: string; go: string; cancel: string; no: string; bad: string }> = {
  bg: { title: "Само за родители", label: "Въведи годината си на раждане", go: "Продължи", cancel: "Назад", no: "Тази част е за родители. Помоли мама или татко да помогнат.", bad: "Въведи година с 4 цифри" },
  en: { title: "For parents only", label: "Enter your year of birth", go: "Continue", cancel: "Back", no: "This part is for parents. Ask a grown-up to help.", bad: "Enter a 4-digit year" },
  de: { title: "Nur für Eltern", label: "Gib dein Geburtsjahr ein", go: "Weiter", cancel: "Zurück", no: "Dieser Teil ist für Eltern. Bitte einen Erwachsenen um Hilfe.", bad: "Gib ein Jahr mit 4 Ziffern ein" },
  fr: { title: "Réservé aux parents", label: "Indique ton année de naissance", go: "Continuer", cancel: "Retour", no: "Cette partie est pour les parents. Demande à un adulte de t'aider.", bad: "Indique une année à 4 chiffres" },
  ru: { title: "Только для родителей", label: "Введи год своего рождения", go: "Продолжить", cancel: "Назад", no: "Этот раздел для родителей. Попроси взрослого помочь.", bad: "Введи год из 4 цифр" },
};

export default function AgeGate() {
  const [req, setReq] = useState<AgeGateRequest | null>(null);
  const [year, setYear] = useState("");
  const [err, setErr] = useState("");
  const [blocked, setBlocked] = useState(false);
  const input = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<AgeGateRequest>).detail;
      setYear(""); setErr("");
      setBlocked(failedThisSession());
      setReq(d);
    };
    window.addEventListener(AGE_GATE_EVENT, on);
    return () => window.removeEventListener(AGE_GATE_EVENT, on);
  }, []);

  useEffect(() => { if (req && !blocked) input.current?.focus(); }, [req, blocked]);

  if (!req) return null;
  const tx = TX[req.lang] || TX.bg;
  const close = (ok: boolean) => { req.resolve(ok); setReq(null); };
  const submit = () => {
    const y = Number(year);
    const now = new Date().getFullYear();
    if (!/^\d{4}$/.test(year) || y < 1900 || y > now) { setErr(tx.bad); return; }
    if (recordAge(y)) close(true);
    else setBlocked(true);
  };

  return (
    <div className="agegate" role="dialog" aria-modal="true" aria-labelledby="agegate-t">
      <div className="agegate-card">
        <h2 id="agegate-t">{tx.title}</h2>
        {blocked ? (
          <>
            <p>{tx.no}</p>
            <div className="agegate-btns">
              <button type="button" onClick={() => close(false)}>{tx.cancel}</button>
            </div>
          </>
        ) : (
          <>
            <label htmlFor="agegate-y">{tx.label}</label>
            <input id="agegate-y" ref={input} inputMode="numeric" pattern="[0-9]*" maxLength={4} autoComplete="off"
              value={year} onChange={(e) => { setYear(e.target.value.replace(/\D/g, "").slice(0, 4)); setErr(""); }}
              onKeyDown={(e) => e.key === "Enter" && submit()} />
            {err && <p className="agegate-err">{err}</p>}
            <div className="agegate-btns">
              <button type="button" onClick={() => close(false)}>{tx.cancel}</button>
              <button type="button" className="go" onClick={submit}>{tx.go}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
