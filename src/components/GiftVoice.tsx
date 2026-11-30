"use client";

import { useEffect, useRef, useState } from "react";

// Voice card on the gift page: asks the server for the recorded story (the
// first visit records it, about a minute), then plays it and offers the MP3,
// the link to send and printing.
export default function GiftVoice({ id, title, childName, fresh }: { id: string; title: string; childName: string; fresh: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [msg, setMsg] = useState("");
  const tries = useRef(0);

  useEffect(() => {
    let stop = false;
    const ask = async () => {
      try {
        const r = await fetch("/api/gift/voice", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }),
        });
        const d = await r.json().catch(() => ({}));
        if (stop) return;
        if (d.url) { setUrl(d.url); setState("ready"); return; }
        // Being recorded in another tab or a moment ago: ask again shortly.
        if (r.status === 202 && tries.current++ < 30) { setTimeout(ask, 8000); return; }
        setState("error");
      } catch {
        if (!stop) setState("error");
      }
    };
    ask();
    return () => { stop = true; };
  }, [id]);

  const share = async () => {
    const link = `${window.location.origin}/podarak/${id}`;
    const text = `Коледна приказка за ${childName}: „${title}“`;
    try {
      if (navigator.share) { await navigator.share({ title, text, url: link }); return; }
    } catch { return; }
    try { await navigator.clipboard.writeText(link); setMsg("Връзката е копирана"); } catch { setMsg(link); }
  };

  return (
    <div className="gift-voice">
      {fresh && <p className="gift-thanks">Благодарим ти! Приказката е твоя завинаги.</p>}
      {state === "loading" && (
        <div className="gift-wait">
          <span className="gift-spin" aria-hidden="true" />
          <span>Аура записва цялата приказка. Отнема около минута.</span>
        </div>
      )}
      {state === "ready" && url && (
        <>
          <audio className="gift-audio" controls preload="metadata" src={url} />
          <a className="gift-btn" href={`${url}?download=1`} download={`${title}.mp3`}>⬇ Свали гласа (MP3)</a>
        </>
      )}
      {state === "error" && <p className="gift-err">Гласът не се записа. Опитай пак след малко, като презаредиш страницата.</p>}
      <div className="gift-row">
        <button type="button" className="gift-btn light" onClick={share}>🎁 Изпрати на баба и дядо</button>
        <button type="button" className="gift-btn light" onClick={() => window.print()}>🖨 Отпечатай</button>
      </div>
      {msg && <p className="gift-msg">{msg}</p>}
    </div>
  );
}

export function GiftPending() {
  useEffect(() => {
    const t = setTimeout(() => window.location.reload(), 5000);
    return () => clearTimeout(t);
  }, []);
  return (
    <main className="reader-screen gift-page">
      <div className="reader-content gift-content" style={{ paddingTop: 60 }}>
        <h1 className="chapter-title">Плащането се потвърждава</h1>
        <p>Страницата ще се обнови сама след няколко секунди.</p>
      </div>
    </main>
  );
}
