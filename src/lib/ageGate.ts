"use client";

import { isStoreApp } from "@/lib/demo";

// Neutral age screen (Google Play Families Policy, 01.12.2026).
// Inside the Play apps, buying, managing the subscription and sharing outside
// the app first ask for the year of birth. Nothing hints at the "right" answer.
// A passed check is remembered for 30 days; a failed one for this window only,
// so a child can't just try again with another year.
// On the website (not a Play app) it always lets the parent through.

const OK_KEY = "ak-adult-until";
const NO_KEY = "ak-adult-no";
const DAYS = 30;
export const AGE_GATE_EVENT = "ak-agegate";

export type AgeGateRequest = { lang: string; resolve: (ok: boolean) => void };

function passedRecently(): boolean {
  try { return Number(localStorage.getItem(OK_KEY) || 0) > Date.now(); } catch { return false; }
}

export function failedThisSession(): boolean {
  try { return sessionStorage.getItem(NO_KEY) === "1"; } catch { return false; }
}

export function recordAge(year: number): boolean {
  const ok = new Date().getFullYear() - year >= 18;
  try {
    if (ok) localStorage.setItem(OK_KEY, String(Date.now() + DAYS * 86400000));
    else sessionStorage.setItem(NO_KEY, "1");
  } catch { /* storage blocked: ask again next time */ }
  return ok;
}

export function requireAdult(lang: string): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (!isStoreApp() || passedRecently()) return Promise.resolve(true);
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent<AgeGateRequest>(AGE_GATE_EVENT, { detail: { lang, resolve } }));
  });
}
