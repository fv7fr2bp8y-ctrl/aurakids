import { put, head, get, list } from "@vercel/blob";

// AuraKids files live in Vercel Blob since 29.11.2026 (Supabase was cut off
// for its storage quota). Two stores, both connected to the project:
// - aurakids-media (public, BLOB_STORE_ID): story pictures and voice files,
//   named by content hash, so they never change.
// - aurakids-data (private, DATA_BLOB_STORE_ID): small JSON records such as
//   family libraries, subscriptions and daily limits. Private because the
//   libraries hold children's names.
// On Vercel the SDK signs in with the project's OIDC token.
const MEDIA = () => process.env.BLOB_STORE_ID;
const DATA = () => process.env.DATA_BLOB_STORE_ID;

export function mediaReady(): boolean { return !!MEDIA(); }
export function dataReady(): boolean { return !!DATA(); }

export async function mediaUrl(path: string): Promise<string | null> {
  if (!MEDIA()) return null;
  try {
    const h = await head(path, { storeId: MEDIA() });
    return h.url;
  } catch {
    return null;
  }
}

export async function mediaPut(path: string, body: ArrayBuffer | Buffer, contentType: string): Promise<string | null> {
  if (!MEDIA()) return null;
  try {
    const r = await put(path, Buffer.from(body as ArrayBuffer), {
      access: "public", contentType, addRandomSuffix: false, allowOverwrite: true,
      cacheControlMaxAge: 31536000, storeId: MEDIA(),
    });
    return r.url;
  } catch (e) {
    console.error("blob media write error:", (e as Error).message);
    return null;
  }
}

export async function dataGet(path: string): Promise<string | null> {
  if (!DATA()) return null;
  try {
    const r = await get(path, { access: "private", useCache: false, storeId: DATA() });
    if (!r || r.statusCode !== 200 || !r.stream) return null;
    return await new Response(r.stream).text();
  } catch {
    return null;
  }
}

export async function dataPut(path: string, text: string): Promise<boolean> {
  if (!DATA()) return false;
  try {
    await put(path, text, {
      access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true,
      cacheControlMaxAge: 60, storeId: DATA(),
    });
    return true;
  } catch (e) {
    console.error("blob data write error:", (e as Error).message);
    return false;
  }
}

// Names (relative to prefix, one level only) of the records under a prefix.
export async function dataList(prefix: string): Promise<string[]> {
  if (!DATA()) return [];
  const p = prefix.replace(/\/?$/, "/");
  const out: string[] = [];
  try {
    let cursor: string | undefined;
    do {
      const r = await list({ prefix: p, limit: 1000, cursor, storeId: DATA() });
      for (const b of r.blobs) {
        const n = b.pathname.slice(p.length);
        if (n && !n.includes("/")) out.push(n);
      }
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor && out.length < 5000);
  } catch { /* empty */ }
  return out;
}
