// ElevenLabs helpers shared by /api/tts and the gift story voice (moved 30.11.2026).

// ElevenLabs v3 (like ONIRA) for paying families only, see takeElevenLabs().
// ELEVENLABS_VOICE_ID picks the narrator; otherwise the friendly voice id maps
// to one of ElevenLabs' premade voices below.
export const EL_MODEL = "eleven_v3";
// Shown in the player ("Мария чете на …"); ASCII-encoded for the header.
export const EL_NAME = encodeURIComponent(process.env.ELEVENLABS_VOICE_NAME || "Аура");
// Pieces of up to ~1600 characters, split between paragraphs and recorded at
// the same time (one 4k-character request took close to a minute).
export const EL_MAX = 1600;
export const EL_VOICE_MAP: Record<string, string> = {
  Schedar: "EXAVITQu4vr4xnSDxMaL", // Sarah — warm female
  Kore: "pFZP5JQG7iQjIQuC4Bku",    // Lily — clear female
  Aoede: "XB0fDUnXU5powFXDhCwa",   // Charlotte — soft
  Leda: "cgSgspJ2msm6clMCkdW9",    // Jessica — young
  Charon: "onwK4e9ZLuTAKqWW03F9",  // Daniel — deep male
  Puck: "TX3LPaxmHKxFdv7VOQHJ",    // Liam — playful male
};
export const EL_DEFAULT = "EXAVITQu4vr4xnSDxMaL";

export async function callElevenLabs(text: string, key: string, voiceId: string): Promise<ArrayBuffer | null> {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({
      text,
      model_id: EL_MODEL,
      language_code: "bg",
      voice_settings: { stability: 0.5, similarity_boost: 0.8 },
    }),
  });
  if (!res.ok) {
    console.error("ElevenLabs error:", res.status, await res.text().catch(() => ""));
    return null;
  }
  return res.arrayBuffer();
}
