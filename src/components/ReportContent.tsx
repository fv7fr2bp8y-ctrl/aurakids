"use client";

import { useState } from "react";
import { storePackage, isStoreApp } from "@/lib/demo";

// "Report this story/comic" under the end card (Google Play AI-Generated
// Content and Families policies, 01.12.2026). One tap opens three reasons;
// one more sends the report. No name or contact data is asked for.

type Reason = "scary" | "inappropriate" | "mistake";

const TX: Record<string, { open: string; ask: string; r: Record<Reason, string>; thanks: string; fail: string; close: string }> = {
  bg: { open: "Докладвай неподходящо съдържание", ask: "Какво не е наред?", r: { scary: "Страшно е за дете", inappropriate: "Неподходящо е за деца", mistake: "Грешка в текста или картинката" }, thanks: "Благодарим! Ще го прегледаме.", fail: "Не успяхме да изпратим. Опитай пак.", close: "Затвори" },
  en: { open: "Report inappropriate content", ask: "What's wrong?", r: { scary: "Too scary for a child", inappropriate: "Not suitable for children", mistake: "A mistake in the text or picture" }, thanks: "Thank you! We'll review it.", fail: "Couldn't send. Please try again.", close: "Close" },
  de: { open: "Unangemessenen Inhalt melden", ask: "Was stimmt nicht?", r: { scary: "Zu gruselig für ein Kind", inappropriate: "Nicht für Kinder geeignet", mistake: "Fehler im Text oder Bild" }, thanks: "Danke! Wir sehen es uns an.", fail: "Senden fehlgeschlagen. Bitte noch einmal.", close: "Schließen" },
  fr: { open: "Signaler un contenu inapproprié", ask: "Quel est le problème ?", r: { scary: "Trop effrayant pour un enfant", inappropriate: "Pas adapté aux enfants", mistake: "Une erreur dans le texte ou l'image" }, thanks: "Merci ! Nous allons le vérifier.", fail: "Envoi impossible. Réessaie.", close: "Fermer" },
  ru: { open: "Пожаловаться на содержание", ask: "Что не так?", r: { scary: "Слишком страшно для ребёнка", inappropriate: "Не подходит для детей", mistake: "Ошибка в тексте или картинке" }, thanks: "Спасибо! Мы проверим.", fail: "Не удалось отправить. Попробуй ещё раз.", close: "Закрыть" },
};

export default function ReportContent({ kind, lang, title, text, images }: {
  kind: "story" | "comic"; lang: string; title: string; text: string; images: string[];
}) {
  const tx = TX[lang] || TX.bg;
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"" | "sending" | "sent" | "fail">("");

  const send = async (reason: Reason) => {
    setState("sending");
    try {
      const r = await fetch("/api/report", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, reason, lang, title, text, images, app: isStoreApp() ? storePackage() : "web" }),
      });
      setState(r.ok ? "sent" : "fail");
    } catch {
      setState("fail");
    }
  };

  if (!open) {
    return (
      <button type="button" className="report-link" onClick={() => setOpen(true)}>
        <span aria-hidden="true">⚑</span> {tx.open}
      </button>
    );
  }
  return (
    <div className="report-box" role="group" aria-label={tx.open}>
      {state === "sent" ? (
        <p className="report-thanks">✓ {tx.thanks}</p>
      ) : (
        <>
          <b>{tx.ask}</b>
          {(Object.keys(tx.r) as Reason[]).map((k) => (
            <button key={k} type="button" disabled={state === "sending"} onClick={() => send(k)}>{tx.r[k]}</button>
          ))}
          {state === "fail" && <p className="report-err">{tx.fail}</p>}
          <button type="button" className="report-close" onClick={() => { setOpen(false); setState(""); }}>{tx.close}</button>
        </>
      )}
    </div>
  );
}
