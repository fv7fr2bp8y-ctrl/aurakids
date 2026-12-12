import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { getSupabase, jsonBucket } from "@/lib/supabase";
import { getEntitlement } from "@/lib/billing";

// Server-side spending brake for the paid AI endpoints. The browser can no
// longer unlock anything by itself: a family code counts as paid only when
// Stripe marked it (unlocks/<code>.json), everyone else gets a small free
// allowance per IP per day, and all free traffic together has a daily ceiling
// so a script or a viral moment can't run up the AI bill.
//
// Counters are tiny JSON files in the private "libraries" bucket under
// limits/<YYYY-MM-DD>/… (UTC day). Read-modify-write is not atomic; under
// parallel requests a counter can lag by one or two, which is fine for a brake.

export type QuotaKind = "story" | "comic" | "image" | "tts";

// Per IP per day, not paid (web demo and the free Play apps).
// 25.11.2026, until the first subscribers: 1 story per person (3 pictures + 1 spare).
const FREE: Record<QuotaKind, number> = { story: 1, comic: 1, image: 4, tts: 5 };
// Per paid family code per day.
// 25.11.2026: 3 stories a day (3 pictures each + spare); the month stays at 30.
const PAID: Record<QuotaKind, number> = { story: 3, comic: 5, image: 12, tts: 20 };
// Subscribers per calendar month, and during the 7-day trial in total.
const MONTHLY: Partial<Record<QuotaKind, number>> = { story: 30, comic: 6 };
const TRIAL: Partial<Record<QuotaKind, number>> = { story: 7, comic: 2 };
// All free traffic together per day: 15 stories (worst case about 3 $ of AI per day).
const GLOBAL_FREE: Record<QuotaKind, number> = { story: 15, comic: 6, image: 50, tts: 40 };
// 12.12.2026 (Spas): the pages in other languages (de, en, fr, ru) get their own
// pool of 5 free stories a day, so Bulgarian traffic can't use up "the first
// one is free" for a German parent from the ad, and the other way round.
const GLOBAL_INTL: Record<QuotaKind, number> = { story: 5, comic: 2, image: 20, tts: 15 };

// Which pool a free request belongs to: the page it came from (/de/…, /en/…)
// or, without a usable Referer, the language the app sent.
const INTL_PATH = /^\/(de|en|fr|ru)(\/|$)/;
export function isIntl(req: NextRequest, lang?: unknown): boolean {
  try {
    const ref = req.headers.get("referer");
    if (ref) {
      const u = new URL(ref);
      if (u.host === req.nextUrl.host) return INTL_PATH.test(u.pathname);
    }
  } catch { /* fall through */ }
  return typeof lang === "string" && ["de", "en", "fr", "ru"].includes(lang);
}

const CODE = /^[A-Z0-9-]{8,40}$/;
const BUCKET = "libraries";

export function familyCodeFrom(req: NextRequest): string {
  const raw = req.cookies.get("ak_code")?.value || req.headers.get("x-family-code") || "";
  const code = decodeURIComponent(raw).trim().toUpperCase();
  return CODE.test(code) ? code : "";
}

export function ipFromHeaders(h: Headers): string {
  const fwd = h.get("x-forwarded-for") || "";
  return fwd.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
}

// Only a salted hash is stored, never the address itself.
export function hashIp(ip: string): string {
  const salt = process.env.QUOTA_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || "aurakids";
  return createHash("sha256").update(`${salt}|${ip}`).digest("hex").slice(0, 24);
}

function ipKey(req: NextRequest): string {
  return hashIp(ipFromHeaders(req.headers));
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

type Sb = NonNullable<ReturnType<typeof getSupabase>>;

async function readCount(sb: Sb, path: string): Promise<number> {
  try {
    const { data, error } = await jsonBucket(sb).download(path);
    if (error || !data) return 0;
    const n = Number(JSON.parse(await data.text())?.n);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

async function writeCount(sb: Sb, path: string, n: number): Promise<void> {
  try {
    const body = new Blob([JSON.stringify({ n: Math.max(0, n) })], { type: "application/json" });
    await jsonBucket(sb).upload(path, body, { contentType: "application/json", upsert: true });
  } catch { /* best effort */ }
}

export type QuotaResult =
  | { ok: true; paid: boolean; refund: () => Promise<void> }
  | { ok: false; paid: boolean; scope: "free" | "paid" | "busy" };

// One filled-in form in the app (29.11.2026). The app orders the story ahead
// while the parent is still on the form; if they then finish the name or change
// the age, a second order follows. Without this, the first one used up the free
// story and the parent saw "limit reached" without ever seeing a story.
// Now a form counts once: up to DRAFT_MAX orders per form, only the first one
// is taken from the daily limits.
const DRAFT = /^[a-f0-9]{16,40}$/;
const DRAFT_MAX = 3;

// Reserve one unit of `kind`. Call right before the paid provider call; call
// refund() if generation fails so the user isn't charged a unit for nothing.
export async function takeQuota(req: NextRequest, kind: QuotaKind, draft?: string, lang?: unknown): Promise<QuotaResult> {
  const sb = getSupabase();
  // Without storage we can't count. Fail closed for the expensive kinds.
  if (!sb) return kind === "comic" || kind === "story" ? { ok: false, paid: false, scope: "busy" } : { ok: true, paid: false, refund: async () => {} };

  const code = familyCodeFrom(req);
  const ent = await getEntitlement(code);
  const paid = ent.paid;
  const day = today();

  const checks: { path: string; limit: number; scope: "free" | "paid" | "busy" }[] = paid
    ? [
        { path: `limits/${day}/code-${code}-${kind}.json`, limit: PAID[kind], scope: "paid" },
        ...(ent.kind === "sub" && MONTHLY[kind] != null
          ? [{ path: `limits/m-${day.slice(0, 7)}/code-${code}-${kind}.json`, limit: MONTHLY[kind]!, scope: "paid" as const }]
          : []),
        ...(ent.kind === "trial" && TRIAL[kind] != null
          ? [{ path: `limits/trial-${ent.sub.subId}/${kind}.json`, limit: TRIAL[kind]!, scope: "paid" as const }]
          : []),
      ]
    : [
        { path: `limits/${day}/ip-${ipKey(req)}-${kind}.json`, limit: FREE[kind], scope: "free" },
        isIntl(req, lang)
          ? { path: `limits/${day}/global-intl-${kind}.json`, limit: GLOBAL_INTL[kind], scope: "busy" as const }
          : { path: `limits/${day}/global-free-${kind}.json`, limit: GLOBAL_FREE[kind], scope: "busy" as const },
      ];

  // A later order from the same form: allowed without touching the daily
  // limits, up to DRAFT_MAX orders for the form in all.
  const draftPath = draft && DRAFT.test(draft) ? `limits/${day}/draft-${draft}.json` : "";
  if (draftPath) {
    const used = await readCount(sb, draftPath);
    if (used >= DRAFT_MAX) return { ok: false, paid, scope: paid ? "paid" : "free" };
    if (used > 0) {
      await writeCount(sb, draftPath, used + 1);
      return { ok: true, paid, refund: async () => writeCount(sb, draftPath, (await readCount(sb, draftPath)) - 1) };
    }
  }

  const counts = await Promise.all(checks.map((c) => readCount(sb, c.path)));
  for (let i = 0; i < checks.length; i++) {
    if (counts[i] >= checks[i].limit) return { ok: false, paid, scope: checks[i].scope };
  }
  await Promise.all(checks.map((c, i) => writeCount(sb, c.path, counts[i] + 1)));
  if (draftPath) await writeCount(sb, draftPath, 1);

  return {
    ok: true,
    paid,
    refund: async () => {
      const all = draftPath ? [...checks.map((c) => c.path), draftPath] : checks.map((c) => c.path);
      const now = await Promise.all(all.map((p) => readCount(sb, p)));
      await Promise.all(all.map((p, i) => writeCount(sb, p, now[i] - 1)));
    },
  };
}

// ElevenLabs voice (≈0,30 $ a story) only for paying families: 15 stories a
// calendar month on a subscription or lifetime unlock, 3 during the trial.
// Returns null when this request should use the cheaper Gemini voice.
const EL_MONTH = 15;
const EL_TRIAL = 3;
export async function takeElevenLabs(req: NextRequest): Promise<{ refund: () => Promise<void> } | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const code = familyCodeFrom(req);
  const ent = await getEntitlement(code);
  if (!ent.paid) return null;
  const path = ent.kind === "trial"
    ? `limits/trial-${ent.sub.subId}/tts-el.json`
    : `limits/m-${today().slice(0, 7)}/code-${code}-tts-el.json`;
  const limit = ent.kind === "trial" ? EL_TRIAL : EL_MONTH;
  const n = await readCount(sb, path);
  if (n >= limit) return null;
  await writeCount(sb, path, n + 1);
  return { refund: async () => writeCount(sb, path, (await readCount(sb, path)) - 1) };
}

// Voice parts of one story share a group id: only the first part is charged
// (daily limit and ElevenLabs allowance); the marker remembers which voice the
// story got so its later parts use the same one.
export async function readGroup(group: string): Promise<{ el: boolean } | null> {
  const sb = getSupabase();
  if (!sb || !/^[a-f0-9]{16,40}$/.test(group)) return null;
  try {
    const { data, error } = await jsonBucket(sb).download(`limits/groups/${group}.json`);
    if (error || !data) return null;
    return JSON.parse(await data.text());
  } catch {
    return null;
  }
}

export async function writeGroup(group: string, info: { el: boolean }) {
  const sb = getSupabase();
  if (!sb || !/^[a-f0-9]{16,40}$/.test(group)) return;
  const body = new Blob([JSON.stringify(info)], { type: "application/json" });
  await jsonBucket(sb).upload(`limits/groups/${group}.json`, body, { contentType: "application/json", upsert: true }).catch(() => {});
}

// Standard "limit reached" answer the app understands.
export function quotaDenied(r: Extract<QuotaResult, { ok: false }>): NextResponse {
  return NextResponse.json({ error: "limit", scope: r.scope, paid: r.paid }, { status: 429 });
}

// Read-only view for the app and for checks (no counter changes).
export async function quotaStatus(req: NextRequest) {
  const sb = getSupabase();
  const code = familyCodeFrom(req);
  const ent = await getEntitlement(code);
  const paid = ent.paid;
  if (!sb) return { paid, storage: false };
  const day = today();
  const kinds: QuotaKind[] = ["story", "comic", "image", "tts"];
  const used = await Promise.all(kinds.map((k) =>
    readCount(sb, paid ? `limits/${day}/code-${code}-${k}.json` : `limits/${day}/ip-${ipKey(req)}-${k}.json`)));
  const limits = paid ? PAID : FREE;
  return {
    paid,
    plan: ent.paid ? ent.kind : null,
    storage: true,
    day,
    left: Object.fromEntries(kinds.map((k, i) => [k, Math.max(0, limits[k] - used[i])])),
  };
}
