import type { NightLang } from "@/lib/nightPages";

// After the holidays the bedtime pages switch by themselves to the same story
// without Christmas (11.12.2026): one sentence differs, in the text and in the
// recording. The Bulgarian page then also drops "Mila" and "Yana", which are
// Christmas stories from start to finish.
const FROM = Date.parse("2026-12-27T00:00:00+02:00");

// ?v=zima shows the later version before that date (not counted, like any ?v).
export const isWinter = (v?: string) => v === "zima" || Date.now() >= FROM;

export const WINTER: Record<NightLang, { src: string; dur: number; kind: string; line: [string, string] }> = {
  bg: { src: "/leka-nosht/niki-zima.mp3", dur: 352, kind: "Зимна приказка, разказана на глас", line: ["Беше коледната нощ. ", ""] },
  en: { src: "/leka-nosht/niki-en-zima.mp3", dur: 328, kind: "A winter story, read aloud", line: ["It was Christmas night.", "It was a winter night."] },
  de: { src: "/leka-nosht/niki-de-zima.mp3", dur: 348, kind: "Eine Wintergeschichte, vorgelesen", line: ["Es war Weihnachtsnacht.", "Es war eine Winternacht."] },
  fr: { src: "/leka-nosht/niki-fr-zima.mp3", dur: 347, kind: "Un conte d'hiver, lu à voix haute", line: ["C'était la nuit de Noël.", "C'était la nuit."] },
};
