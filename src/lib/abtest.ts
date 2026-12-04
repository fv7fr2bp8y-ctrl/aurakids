import { createHash } from "crypto";

// A/B/C test of the Christmas landing page (/koleda). Every visitor gets one
// variant from a hash of their (salted, hashed) IP: nothing is stored on the
// device, and the same visitor sees the same variant.
export const KOLEDA_VARIANTS = ["A", "B", "C"] as const;
export type KoledaVariant = (typeof KOLEDA_VARIANTS)[number];

export function pickVariant(ipHash: string): KoledaVariant {
  const n = parseInt(createHash("sha1").update(`koleda|${ipHash}`).digest("hex").slice(0, 8), 16);
  return KOLEDA_VARIANTS[n % KOLEDA_VARIANTS.length];
}

export function isVariant(v: unknown): v is KoledaVariant {
  return typeof v === "string" && (KOLEDA_VARIANTS as readonly string[]).includes(v);
}

// "checkout": a pay button pressed on the paywall or under the story.
// "offer" (04.12.2026): the offer under the finished story came into view.
export const AB_EVENTS = ["view", "click", "story", "offer", "paywall", "checkout"] as const;
export type AbEvent = (typeof AB_EVENTS)[number];

// Where the visitor came from (src/lib/source.ts): the Google ad or the rest.
export const AB_SOURCES = ["ads", "other"] as const;
export type AbSource = (typeof AB_SOURCES)[number];
