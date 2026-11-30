import { NextRequest, NextResponse } from "next/server";
import { requireSameOrigin } from "@/lib/originCheck";
import { stripe, siteOrigin } from "@/lib/billing";
import { GIFT_PRICE_CENTS, GIFT_UNTIL, cleanImages, newGiftId, saveGift, type Gift } from "@/lib/gifts";

// Start buying a gift story (one-time 4,99 €). The story the family just made
// is saved as a pending gift, then Stripe Checkout opens. /api/unlock and the
// webhook mark it paid; the page /podarak/<id> shows it.
const CODE = /^[A-Z0-9-]{8,40}$/;
const label = (v: unknown, max = 40) => String(v || "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, max);
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: NextRequest) {
  const blocked = requireSameOrigin(req);
  if (blocked) return blocked;
  if (Date.now() > GIFT_UNTIL) return NextResponse.json({ error: "ended" }, { status: 410 });
  if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: "payments not configured" }, { status: 503 });

  const body = await req.json().catch(() => ({}));
  const code = String(body?.code || "").toUpperCase();
  const s = body?.story || {};
  const story = {
    title: text(s.title, 200),
    childName: text(s.childName, 40),
    story: text(s.story, 9000),
    voiceText: text(s.voiceText, 9500) || undefined,
    images: cleanImages(s.images),
    lang: text(s.lang, 5) || "bg",
  };
  if (!story.title || !story.story || !story.childName) return NextResponse.json({ error: "bad story" }, { status: 400 });

  const gift: Gift = {
    id: newGiftId(),
    status: "pending",
    created: Date.now(),
    code: CODE.test(code) ? code : "",
    src: label(body?.src) || "other",
    camp: label(body?.camp),
    story,
  };
  if (!(await saveGift(gift))) return NextResponse.json({ error: "storage" }, { status: 503 });

  const origin = siteOrigin(req.nextUrl.origin);
  // No child's name in Stripe: the product name is the same for everyone.
  const form: Record<string, string> = {
    mode: "payment",
    success_url: `${origin}/api/unlock?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/prikazki?gift=canceled`,
    locale: "auto",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String(GIFT_PRICE_CENTS),
    "line_items[0][price_data][product_data][name]": "Коледна приказка с името на детето (подарък)",
    "line_items[0][price_data][product_data][description]": "Цялата приказка, записана с глас, с картинките. Остава завинаги, може да се свали и подари.",
    "metadata[kind]": "gift",
    "metadata[gift]": gift.id,
    "metadata[src]": gift.src,
    "payment_intent_data[metadata][kind]": "gift",
    "payment_intent_data[metadata][src]": gift.src,
    client_reference_id: gift.id,
  };
  if (gift.code) form["metadata[code]"] = gift.code;
  if (gift.camp) {
    form["metadata[camp]"] = gift.camp;
    form["payment_intent_data[metadata][camp]"] = gift.camp;
  }
  try {
    const session = await stripe("/checkout/sessions", { form });
    return NextResponse.json({ url: session.url, id: gift.id });
  } catch (e) {
    console.error("gift checkout error:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "checkout" }, { status: 502 });
  }
}
