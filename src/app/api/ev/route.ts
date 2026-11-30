import { NextRequest, NextResponse } from "next/server";
import { requireSameOrigin } from "@/lib/originCheck";

// Offer counters (28.11.2026): "offer_view" when the subscription card under a
// finished story comes into view, "offer_click" when a pay button is pressed.
// Written only to the server log as one line, no names and no addresses, so
// it works while the database is down. Count with:
//   vercel logs --project <id> --since 7d -q "ak-ev offer_view"
const EVENTS = new Set(["offer_view", "offer_click", "gift_view", "gift_click"]);

export async function POST(req: NextRequest) {
  const blocked = requireSameOrigin(req);
  if (blocked) return blocked;
  const ua = req.headers.get("user-agent") || "";
  if (/bot|crawl|spider|preview|headless/i.test(ua)) return NextResponse.json({ ok: true });
  const body = await req.json().catch(() => ({}));
  const e = String(body?.e || "");
  if (!EVENTS.has(e)) return NextResponse.json({ ok: false }, { status: 400 });
  const plan = body?.plan === "month" || body?.plan === "year" ? body.plan : "";
  const src = body?.s === "ads" ? "ads" : "other";
  console.log(`ak-ev ${e}${plan ? ` ${plan}` : ""} src=${src}`);
  return NextResponse.json({ ok: true });
}
