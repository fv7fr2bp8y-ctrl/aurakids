import { createClient } from "@supabase/supabase-js";
import { dataGet, dataList, dataPut, mediaPut, mediaUrl } from "@/lib/blobStore";

// 29.11.2026: everything AuraKids stores moved from Supabase to Vercel Blob
// (see lib/blobStore). Supabase stays only as a configured flag and for old
// pictures still referenced as /api/img/<name>. The function names are kept so
// the callers did not have to change.
// Callers use getSupabase() only as "storage is configured" and pass the
// result to jsonBucket(). Without the Blob data store the server cannot count
// limits, so it reports "not configured" then.
export type StoreHandle = { blob: true };
type Sb = StoreHandle;
export function getSupabase(): StoreHandle | null {
  return process.env.DATA_BLOB_STORE_ID ? { blob: true } : null;
}

// ---------- Story text cache ----------
export async function getCachedStory(cacheKey: string) {
  const s = await dataGet(`stories/${cacheKey}.json`);
  if (!s) return null;
  try {
    return JSON.parse(s) as { title: string; story: string; image_prompts: string[] };
  } catch {
    return null;
  }
}

export async function saveCachedStory(cacheKey: string, title: string, story: string, imagePrompts: string[]) {
  await dataPut(`stories/${cacheKey}.json`, JSON.stringify({ title, story, image_prompts: imagePrompts }));
}

// ---------- Story pictures (public media store, JPEG) ----------
export async function getCachedImage(fileName: string): Promise<string | null> {
  return mediaUrl(`images/${fileName}`);
}

export async function saveImageToStorage(fileName: string, source: string | ArrayBuffer): Promise<string | null> {
  try {
    let buf: Buffer;
    if (typeof source === "string") {
      const res = await fetch(source);
      if (!res.ok) return null;
      buf = Buffer.from(await res.arrayBuffer());
    } else {
      buf = Buffer.from(source);
    }
    const sharp = (await import("sharp")).default;
    const jpg = await sharp(buf).resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
    const url = await mediaPut(`images/${fileName}`, jpg, "image/jpeg");
    // A picture that was already paid for is never thrown away: if it cannot be
    // stored, it goes back inside the answer.
    return url ?? `data:image/jpeg;base64,${jpg.toString("base64")}`;
  } catch (e) {
    console.error("saveImageToStorage exception:", e);
    return null;
  }
}

// ---------- Voice files (public media store) ----------
export async function getCachedAudio(fileName: string): Promise<string | null> {
  return mediaUrl(`audio/${fileName}`);
}

export async function saveAudioToStorage(fileName: string, audio: ArrayBuffer): Promise<string | null> {
  const contentType = fileName.endsWith(".mp3") ? "audio/mpeg" : "audio/wav";
  return mediaPut(`audio/${fileName}`, audio, contentType);
}

// ---------- Cloud library (per family code, private data store) ----------
export async function getLibraryFile(code: string): Promise<unknown[] | null> {
  const s = await dataGet(`${code}.json`);
  if (!s) return [];
  try {
    return JSON.parse(s);
  } catch {
    return [];
  }
}

export async function putLibraryFile(code: string, items: unknown[]): Promise<boolean> {
  return dataPut(`${code}.json`, JSON.stringify(items));
}

// ---------- Paid unlock markers (per family code) ----------
export async function markUnlocked(code: string): Promise<boolean> {
  return dataPut(`unlocks/${code}.json`, JSON.stringify({ unlocked: true, at: new Date().toISOString() }));
}

// Paid = one-time "Пълен достъп" (old) or a live subscription / trial.
export async function isCodeUnlocked(code: string): Promise<boolean> {
  const { getEntitlement } = await import("@/lib/billing");
  return (await getEntitlement(code)).paid;
}

// ---------- Small JSON records ----------
// Subscriptions, unlocks, limits, A/B counts, stress cache. jsonBucket() keeps
// the download/upload/list shape the callers already use. Records are also kept
// in this server's memory for a short while, so counters stay right even if a
// read comes back from a slightly older copy.
const MEM = new Map<string, { text: string; at: number }>();
const MEM_MS = 60_000;

export function jsonBucket(_sb?: Sb) {
  void _sb;
  return {
    async download(path: string): Promise<{ data: { text: () => Promise<string> } | null; error: unknown }> {
      const m = MEM.get(path);
      if (m && Date.now() - m.at < MEM_MS) return { data: { text: async () => m.text }, error: null };
      const s = await dataGet(path);
      if (s == null) return { data: null, error: "missing" };
      return { data: { text: async () => s }, error: null };
    },
    async upload(path: string, body: Blob | string, _opts?: unknown): Promise<{ error: unknown }> {
      void _opts;
      const text = typeof body === "string" ? body : await body.text();
      MEM.set(path, { text, at: Date.now() });
      if (MEM.size > 20000) MEM.delete(MEM.keys().next().value as string);
      const ok = await dataPut(path, text);
      return { error: ok ? null : "write failed" };
    },
    async list(prefix: string, _opts?: unknown): Promise<{ data: { name: string }[] | null; error: unknown }> {
      void _opts;
      const names = await dataList(prefix);
      return { data: names.map((name) => ({ name })), error: null };
    },
  };
}

// ---------- Old pictures kept in the Supabase database ----------
// Served by /api/img/<name> for libraries that still link there.
export async function getDbImage(name: string): Promise<{ mime: string; b64: string } | null> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  try {
    const { data, error } = await createClient(url, key).from("img").select("mime,b64").eq("name", name).maybeSingle();
    return error || !data ? null : data;
  } catch {
    return null;
  }
}
