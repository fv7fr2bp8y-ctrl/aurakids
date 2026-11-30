import { randomBytes } from "crypto";
import { dataGet, dataPut } from "@/lib/blobStore";

// Gift story (30.11.2026): a one-time purchase of 4,99 € that turns the story
// a family just made into a keepsake: the whole story recorded by Аура
// (ElevenLabs), a page of its own to send to grandparents, the voice as an
// MP3 to download, and the text and pictures to print. Sold until Christmas.
//
// A gift is a JSON record in the private data store, gifts/<id>.json, with a
// random 32-hex id. The id is the only key to the page, so it is never listed
// anywhere. The child's name stays here, never in Stripe or in the address.

export { GIFT_PRICE_CENTS, GIFT_UNTIL } from "@/lib/giftConfig";

export type GiftStory = {
  title: string;
  childName: string;
  story: string;
  voiceText?: string;
  images: string[];
  lang: string;
};

export type Gift = {
  id: string;
  status: "pending" | "paid";
  created: number;
  paidAt?: number;
  session?: string;
  code: string;
  src: string;
  camp: string;
  story: GiftStory;
  // Voice: the MP3 address once recorded; "recording" while it is being made.
  voice?: { url?: string; started?: number; tries?: number };
};

const ID = /^[a-f0-9]{32}$/;
const path = (id: string) => `gifts/${id}.json`;

export function isGiftId(id: unknown): id is string {
  return typeof id === "string" && ID.test(id);
}

export function newGiftId(): string {
  return randomBytes(16).toString("hex");
}

export async function getGift(id: string): Promise<Gift | null> {
  if (!isGiftId(id)) return null;
  const raw = await dataGet(path(id));
  if (!raw) return null;
  try { return JSON.parse(raw) as Gift; } catch { return null; }
}

export async function saveGift(g: Gift): Promise<boolean> {
  return dataPut(path(g.id), JSON.stringify(g));
}

export async function markGiftPaid(id: string, session: string): Promise<Gift | null> {
  const g = await getGift(id);
  if (!g) return null;
  if (g.status !== "paid") {
    g.status = "paid";
    g.paidAt = Date.now();
    g.session = session;
    await saveGift(g);
  }
  return g;
}

// Only pictures we made ourselves may go on the gift page.
export function cleanImages(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((u): u is string => typeof u === "string")
    .filter((u) => /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/images\/[A-Za-z0-9._-]+$/.test(u)
      || /^\/api\/img\/[A-Za-z0-9._-]+$/.test(u))
    .slice(0, 3);
}
