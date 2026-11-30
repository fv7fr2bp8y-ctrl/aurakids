import { NextRequest, NextResponse } from "next/server";
import { requireSameOrigin } from "@/lib/originCheck";
import { getGift, saveGift } from "@/lib/gifts";
import { mediaPut } from "@/lib/blobStore";
import { addStress } from "@/lib/stress";
import { EL_DEFAULT, EL_MAX, callElevenLabs } from "@/lib/elevenlabs";
import { splitParagraphs } from "@/lib/textSplit";

export const maxDuration = 180;

// The gift story's voice: the whole story recorded once by Аура (ElevenLabs,
// about 0,30 $), kept as gifts/<id>.mp3 in the public media store. Later
// visits (the grandparents) get the saved file.
const MAX_TRIES = 3;
const BUSY_MS = 4 * 60 * 1000;

export async function POST(req: NextRequest) {
  const blocked = requireSameOrigin(req);
  if (blocked) return blocked;
  const { id } = await req.json().catch(() => ({}));
  const gift = await getGift(String(id || ""));
  if (!gift || gift.status !== "paid") return NextResponse.json({ error: "not found" }, { status: 404 });
  if (gift.voice?.url) return NextResponse.json({ url: gift.voice.url });

  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) return NextResponse.json({ error: "voice not configured" }, { status: 503 });
  const v = gift.voice || {};
  if (v.started && Date.now() - v.started < BUSY_MS) return NextResponse.json({ busy: true }, { status: 202 });
  if ((v.tries || 0) >= MAX_TRIES) return NextResponse.json({ error: "voice failed" }, { status: 500 });

  gift.voice = { started: Date.now(), tries: (v.tries || 0) + 1 };
  await saveGift(gift);

  const s = gift.story;
  const text = s.voiceText || `${s.title}.\n\n${s.story}`;
  // Same as /api/tts for ElevenLabs: only the dictionary layers it needs.
  const parts = splitParagraphs(addStress(text, {}, { wiki: false }), EL_MAX);
  const voiceId = process.env.ELEVENLABS_VOICE_ID || EL_DEFAULT;
  const out = await Promise.all(parts.map(async (p) =>
    (await callElevenLabs(p, key, voiceId)) ?? (await callElevenLabs(p, key, voiceId))));
  if (!out.every((b): b is ArrayBuffer => !!b)) {
    gift.voice = { tries: gift.voice.tries };
    await saveGift(gift);
    return NextResponse.json({ error: "voice failed" }, { status: 502 });
  }
  const total = out.reduce((n, b) => n + b.byteLength, 0);
  const joined = new Uint8Array(total);
  let off = 0;
  for (const b of out) { joined.set(new Uint8Array(b), off); off += b.byteLength; }
  const url = await mediaPut(`gifts/${gift.id}.mp3`, joined.buffer, "audio/mpeg");
  if (!url) {
    gift.voice = { tries: gift.voice.tries };
    await saveGift(gift);
    return NextResponse.json({ error: "storage" }, { status: 503 });
  }
  gift.voice = { url, tries: gift.voice.tries };
  await saveGift(gift);
  return NextResponse.json({ url });
}
