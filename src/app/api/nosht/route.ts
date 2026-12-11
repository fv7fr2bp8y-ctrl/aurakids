import { NextRequest, NextResponse } from "next/server";
import { getSupabase, jsonBucket } from "@/lib/supabase";
import { hashIp, ipFromHeaders } from "@/lib/quota";
import { NIGHT_EVENTS, type NightEvent } from "@/lib/nightStory";

// Counts for /prikazki-za-leka-nosht. One tiny record per visitor, day, source
// and event, named by a short hash (never an address), so two events arriving
// together cannot overwrite each other.
// The other languages are counted apart (GET ?l=de).
const DIRS: Record<string, string> = { bg: "ab/nosht", en: "ab/night-en", de: "ab/night-de", fr: "ab/night-fr" };
const langOf = (l: unknown) => (Object.keys(DIRS).includes(String(l)) ? String(l) : "bg");

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const e = body?.e as NightEvent;
  if (!NIGHT_EVENTS.includes(e)) return NextResponse.json({ ok: false }, { status: 400 });
  const ua = req.headers.get("user-agent") || "";
  if (/bot|crawl|spider|preview|facebookexternalhit|headless/i.test(ua)) return NextResponse.json({ ok: true });
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ ok: false });
  const src = body?.s === "ads" ? "ads" : "other";
  const who = hashIp(ipFromHeaders(req.headers)).slice(0, 12);
  const day = new Date().toISOString().slice(0, 10);
  console.log(`ak-ev nosht_${e} ${src} ${langOf(body?.l)}`);
  await jsonBucket(sb).upload(`${DIRS[langOf(body?.l)]}/${day}_${src}_${e}_${who}.json`, "1");
  return NextResponse.json({ ok: true });
}

// Report: only counts, no visitor data, so it needs no key.
export async function GET(req: NextRequest) {
  const sb = getSupabase();
  if (!sb) return NextResponse.json({ error: "no storage" }, { status: 500 });
  const zero = () => Object.fromEntries(NIGHT_EVENTS.map((e) => [e, 0])) as Record<NightEvent, number>;
  const total: Record<string, Record<NightEvent, number>> = { ads: zero(), other: zero() };
  const days: Record<string, Record<string, Record<NightEvent, number>>> = {};
  const { data: files } = await jsonBucket(sb).list(DIRS[langOf(req.nextUrl.searchParams.get("l"))]);
  for (const f of files ?? []) {
    const [day, src, e] = f.name.split("_") as [string, string, NightEvent];
    if (!total[src] || !NIGHT_EVENTS.includes(e)) continue;
    total[src][e]++;
    ((days[day] ??= {})[src] ??= zero())[e]++;
  }
  return NextResponse.json({ total, days });
}
