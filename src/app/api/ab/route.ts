import { NextRequest, NextResponse } from "next/server";
import { getSupabase, jsonBucket } from "@/lib/supabase";
import { hashIp, ipFromHeaders } from "@/lib/quota";
import { AB_EVENTS, AB_SOURCES, KOLEDA_VARIANTS, isVariant, type AbEvent, type AbSource } from "@/lib/abtest";

// Counts for the /koleda test: who saw which variant, who pressed the button,
// who got a finished story, who hit the paywall. Unique visitors per day: each
// day file keeps short hashes per variant and event, never addresses.
const BUCKET = "libraries";
const dayPath = (day: string) => `ab/koleda/${day}.json`;
type Day = Record<string, Partial<Record<AbEvent, string[]>>>;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const v = body?.v;
  const e = body?.e as AbEvent;
  if (!isVariant(v) || !AB_EVENTS.includes(e)) return NextResponse.json({ ok: false }, { status: 400 });
  // Skip bots and link previews.
  const ua = req.headers.get("user-agent") || "";
  if (/bot|crawl|spider|preview|facebookexternalhit|headless/i.test(ua)) return NextResponse.json({ ok: true });
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ ok: false });
  const who = hashIp(ipFromHeaders(req.headers)).slice(0, 12);
  const day = new Date().toISOString().slice(0, 10);
  let data: Day = {};
  try {
    const { data: f } = await jsonBucket(sb).download(dayPath(day));
    if (f) data = JSON.parse(await f.text());
  } catch { /* first event of the day */ }
  // 30.11.2026: also per source (the Google ad or the rest), kept as
  // "src-ads" / "src-other" next to the variants.
  const src: AbSource = body?.s === "ads" ? "ads" : "other";
  console.log(`ak-ev koleda_${e} ${v} ${src}`);
  const list = ((data[v] ??= {})[e] ??= []);
  const bySrc = ((data[`src-${src}`] ??= {})[e] ??= []);
  if (!list.includes(who) || !bySrc.includes(who)) {
    if (!list.includes(who)) list.push(who);
    if (!bySrc.includes(who)) bySrc.push(who);
    const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    await jsonBucket(sb).upload(dayPath(day), blob, { contentType: "application/json", upsert: true });
  }
  return NextResponse.json({ ok: true });
}

// Report: GET /api/ab → totals per variant and per day. Only counts, no
// visitor data, so it needs no key.
export async function GET() {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "no storage" }, { status: 500 });
  const { data: files } = await jsonBucket(sb).list("ab/koleda", { limit: 400 });
  const total: Record<string, Record<AbEvent, number>> = {};
  const zero = () => Object.fromEntries(AB_EVENTS.map((e) => [e, 0])) as Record<AbEvent, number>;
  for (const v of KOLEDA_VARIANTS) total[v] = zero();
  // Counted per source only from 30.11.2026 on.
  const bySource: Record<string, Record<AbEvent, number>> = {};
  for (const s of AB_SOURCES) bySource[s] = zero();
  const days: Record<string, Record<string, Record<string, number>>> = {};
  for (const f of files ?? []) {
    const { data: blob } = await jsonBucket(sb).download(`ab/koleda/${f.name}`);
    if (!blob) continue;
    const d: Day = JSON.parse(await blob.text());
    const day = f.name.replace(".json", "");
    days[day] = {};
    for (const v of KOLEDA_VARIANTS) {
      days[day][v] = {};
      for (const e of AB_EVENTS) {
        const n = d[v]?.[e]?.length ?? 0;
        total[v][e] += n;
        days[day][v][e] = n;
      }
    }
    for (const src of AB_SOURCES) {
      const row = d[`src-${src}`];
      if (!row) continue;
      days[day][src] = {};
      for (const e of AB_EVENTS) {
        const n = row[e]?.length ?? 0;
        bySource[src][e] += n;
        days[day][src][e] = n;
      }
    }
  }
  return NextResponse.json({ total, bySource, days });
}
