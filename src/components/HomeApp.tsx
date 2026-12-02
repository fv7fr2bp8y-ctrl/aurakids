"use client";

import { useEffect, useState } from "react";
import StoryGenerator from "@/components/StoryGenerator";
import HeroSection from "@/components/HeroSection";
import Library from "@/components/Library";
import HowItWorks from "@/components/HowItWorks";
import StoryPreview from "@/components/StoryPreview";
import ListenExcerpt from "@/components/ListenExcerpt";
import Footer from "@/components/Footer";
import { soleFormat as buildSoleFormat } from "@/lib/appConfig";

type Mode = "home" | "story" | "comic" | "library";
const START_NAME_KEY = "ak-start-name";

// `forced` locks this route to one product (used by /prikazki and /komiksi).
// Otherwise it falls back to the build-time sole format (dedicated deploys) or
// the combined app with both doors.
export default function HomeApp({ forced }: { forced?: "story" | "comic" }) {
  const [mode, setMode] = useState<Mode>("home");
  const [lang, setLang] = useState("bg");

  const [startName, setStartName] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("ak-lang");
    if (saved) setLang(saved);
    // A name typed on the portal (02.12.2026): open the story creator at once.
    // Kept only for this tab and removed right away; never put in the URL.
    if (forced === "story") {
      try {
        const n = sessionStorage.getItem(START_NAME_KEY);
        if (n !== null) {
          sessionStorage.removeItem(START_NAME_KEY);
          setStartName(n);
          setMode("story");
        }
      } catch { /* storage blocked: normal start */ }
    }
  }, [forced]);

  const changeLang = (l: string) => {
    setLang(l);
    localStorage.setItem("ak-lang", l);
  };

  const sole = forced ?? buildSoleFormat;
  const isBoth = !sole;
  const genFormat: "story" | "comic" = sole ?? (mode === "comic" ? "comic" : "story");
  const startPrimary = () => setMode(sole ?? "story");

  // "Go home" for the logo. On a dedicated route (/prikazki, /komiksi) home is
  // the portal, so navigate there; on the combined app just reset SPA state.
  const goHome = () => {
    if (forced) { window.location.href = "/"; return; }
    setMode("home");
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  };

  if (mode === "library") {
    return (
      <main className="flex flex-col min-h-screen">
        <Library lang={lang} onBack={() => setMode("home")} onNew={startPrimary} />
      </main>
    );
  }

  if (mode !== "home") {
    return (
      <main className="flex flex-col min-h-screen">
        <StoryGenerator format={genFormat} lang={lang} onLangChange={changeLang}
          startName={genFormat === "story" ? startName : undefined}
          onBack={() => setMode("home")} onHome={goHome} />
      </main>
    );
  }

  // On the combined home the two doors lead to the dedicated apps, so an
  // install from there picks up the right PWA (name, icon, scope).
  const goStory = isBoth ? () => { window.location.href = "/prikazki"; } : () => setMode("story");
  const goComic = isBoth ? () => { window.location.href = "/komiksi"; } : () => setMode("comic");
  const startWithName = (n: string) => {
    try { sessionStorage.setItem(START_NAME_KEY, n); } catch { /* storage blocked */ }
    window.location.href = "/prikazki";
  };

  return (
    <main className="flex flex-col min-h-screen">
      <HeroSection lang={lang} onLangChange={changeLang} soleFormat={sole}
        onStartStory={goStory} onStartComic={goComic}
        onOpenLibrary={() => setMode("library")}
        onHome={goHome} langLinks={isBoth}
        onStartWithName={isBoth && lang === "bg" ? startWithName : undefined} />
      {isBoth && lang === "bg" && (
        <>
          <HowItWorks />
          <StoryPreview onStart={() => setMode("story")} />
          <ListenExcerpt onStart={() => setMode("story")} />
        </>
      )}
      <Footer lang={lang} />
    </main>
  );
}
