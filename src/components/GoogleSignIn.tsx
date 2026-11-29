"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GOOGLE_CLIENT_ID } from "@/lib/googleAuth";
import { ACCOUNT_EVENT, completeGoogleSignIn, type Account } from "@/lib/account";
import { t } from "@/lib/i18n";
import { isStoreApp } from "@/lib/demo";

// Google's own "Continue with Google" button (Google Identity Services).
// Variant B (library card) and C (under "The End"), chosen by Spas 29.11.2026.

type Gsi = {
  accounts: { id: {
    initialize: (o: Record<string, unknown>) => void;
    renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
  } };
};

let loading: Promise<Gsi | null> | null = null;
let handler: ((credential: string) => void) | null = null;

function loadGsi(): Promise<Gsi | null> {
  if (loading) return loading;
  loading = new Promise((resolve) => {
    const w = window as unknown as { google?: Gsi };
    if (w.google?.accounts?.id) return resolve(w.google);
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => {
      const g = (window as unknown as { google?: Gsi }).google ?? null;
      g?.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (r: { credential?: string }) => { if (r.credential) handler?.(r.credential); },
        ux_mode: "popup",
        auto_select: false,
        itp_support: true,
      });
      resolve(g);
    };
    s.onerror = () => { loading = null; resolve(null); };
    document.head.appendChild(s);
  });
  return loading;
}

// Not inside the Google Play apps: their Play data declaration says no account
// data is collected, so sign-in stays on the website (aurakids.fun) for now.
export function useSignInAvailable(): boolean {
  return useSyncExternalStore(() => () => {}, () => !isStoreApp(), () => false);
}

// The account is cached as a string so the snapshot stays stable between renders.
function readAccountRaw(): string {
  try { return localStorage.getItem("ak-account") || ""; } catch { return ""; }
}
function subscribeAccount(cb: () => void) {
  window.addEventListener(ACCOUNT_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(ACCOUNT_EVENT, cb); window.removeEventListener("storage", cb); };
}

export function useAccount(): Account | null {
  const raw = useSyncExternalStore(subscribeAccount, readAccountRaw, () => "");
  if (!raw) return null;
  try { return JSON.parse(raw) as Account; } catch { return null; }
}

export function GoogleButton({ lang, onSignedIn }: { lang: string; onSignedIn?: (a: Account) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    handler = async (credential) => {
      setBusy(true);
      setError(false);
      try {
        const a = await completeGoogleSignIn(credential);
        onSignedIn?.(a);
      } catch {
        setError(true);
      } finally {
        setBusy(false);
      }
    };
    // Google's button is drawn once it is on screen: drawn off screen (under
    // "The End", before the reader scrolls there) it stayed empty.
    let io: IntersectionObserver | null = null;
    const draw = () => loadGsi().then((g) => {
      if (!alive || !g || !box.current) return;
      const width = Math.min(360, Math.max(220, Math.round(box.current.getBoundingClientRect().width)));
      box.current.innerHTML = "";
      g.accounts.id.renderButton(box.current, {
        type: "standard", theme: "outline", size: "large", text: "continue_with",
        shape: "rectangular", logo_alignment: "center", locale: lang, width,
      });
    });
    if (box.current && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((es) => {
        if (es.some((x) => x.isIntersecting)) { io?.disconnect(); draw(); }
      });
      io.observe(box.current);
    } else {
      draw();
    }
    return () => { alive = false; io?.disconnect(); };
  }, [lang, onSignedIn]);

  return (
    <div className="gsi-wrap">
      <div ref={box} className="gsi-btn" aria-busy={busy} style={{ opacity: busy ? 0.5 : 1 }} />
      {error && <p className="gsi-err">{t(lang, "gError")}</p>}
    </div>
  );
}
