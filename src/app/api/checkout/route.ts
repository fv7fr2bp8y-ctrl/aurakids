import { NextRequest, NextResponse } from "next/server";
import { PLANS, TRIAL_DAYS, getPriceId, stripe, type Plan, siteOrigin, readSub } from "@/lib/billing";

// Stripe Checkout tied to the visitor's family code.
//   plan "month" | "year" → subscription with a 7-day trial, email only, no card
//                           (a family code that already had a trial pays from day one)
//   no plan               → the old one-time "Пълен достъп" (STRIPE_PRICE_ID),
//                           kept so the current paywall keeps working.
const CODE = /^[A-Z0-9-]{8,40}$/;
const LOCALES = new Set(["bg", "en", "de", "fr", "ru"]);
const BACK = /^\/(?:[a-z0-9-]{1,60}(?:\/[a-z0-9-]{1,60})?)?$/;

// GET = public prices for the paywall + a configuration self-check (booleans only).
export async function GET() {
  const key = process.env.STRIPE_SECRET_KEY;
  const price = process.env.STRIPE_PRICE_ID;
  const subscription = {
    currency: "eur",
    trialDays: TRIAL_DAYS,
    month: PLANS.month.amount / 100,
    year: PLANS.year.amount / 100,
  };
  if (!key || !price) {
    return NextResponse.json({ configured: false, subscription, STRIPE_SECRET_KEY: key ? "SET" : "MISSING", STRIPE_PRICE_ID: price ? "SET" : "MISSING" });
  }
  try {
    const p = await stripe(`/prices/${price}`);
    return NextResponse.json({
      configured: true,
      livemode: p.livemode,
      currency: p.currency,
      amount: p.unit_amount != null ? p.unit_amount / 100 : null,
      type: p.type,
      webhook: process.env.STRIPE_WEBHOOK_SECRET ? "SET" : "MISSING",
      subscription,
    });
  } catch (e) {
    return NextResponse.json({ configured: false, subscription, error: e instanceof Error ? e.message : "error" });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { code: raw, plan: rawPlan, src: rawSrc, camp: rawCamp, lang: rawLang, back: rawBack } = await req.json();
    // Stripe page in the visitor's language (it was "auto", which showed English
    // on many Bulgarian phones), and back to the page they came from on cancel.
    const locale = LOCALES.has(String(rawLang)) ? String(rawLang) : "auto";
    const back = typeof rawBack === "string" && BACK.test(rawBack) ? rawBack : "/";
    // Where the visitor came from (src/lib/source.ts), so trials and payments
    // from the Google ad can be told apart in Stripe. Short labels only.
    const src = String(rawSrc || "other").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 40) || "other";
    const camp = String(rawCamp || "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 40);
    const code = String(raw || "").toUpperCase();
    if (!CODE.test(code)) return NextResponse.json({ error: "bad code" }, { status: 400 });
    const plan: Plan | null = rawPlan === "month" || rawPlan === "year" ? rawPlan : null;

    if (!process.env.STRIPE_SECRET_KEY) return NextResponse.json({ error: "payments not configured" }, { status: 503 });

    const origin = siteOrigin(req.nextUrl.origin);
    const form: Record<string, string> = {
      success_url: `${origin}/api/unlock?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}${back}?canceled=1`,
      "metadata[code]": code,
      "metadata[src]": src,
      ...(camp ? { "metadata[camp]": camp } : {}),
      client_reference_id: code,
      "metadata[page]": back,
      // Page language, so trials can be counted per language (12.12.2026).
      "metadata[lang]": locale === "auto" ? "other" : locale,
      locale,
      "line_items[0][quantity]": "1",
    };

    if (plan) {
      form.mode = "subscription";
      form["line_items[0][price]"] = await getPriceId(plan);
      // One free trial per family code: after it (ended, canceled or paid) the
      // next checkout asks for the card and charges the first period.
      const prior = await readSub(code).catch(() => null);
      const firstTrial = !prior;
      if (firstTrial) form["subscription_data[trial_period_days]"] = String(TRIAL_DAYS);
      form["subscription_data[metadata][code]"] = code;
      form["subscription_data[metadata][app]"] = "aurakids";
      form["subscription_data[metadata][src]"] = src;
      form["subscription_data[metadata][lang]"] = locale === "auto" ? "other" : locale;
      if (camp) form["subscription_data[metadata][camp]"] = camp;
      // 09.12.2026 (Spas): the trial starts with an email only. If no card is
      // added by the end of the trial, the subscription is canceled, nothing is
      // charged and access stops (activeSub refreshes it from Stripe).
      if (firstTrial) {
        form["subscription_data[trial_settings][end_behavior][missing_payment_method]"] = "cancel";
        form.payment_method_collection = "if_required";
      } else {
        form.payment_method_collection = "always";
      }
    } else {
      const price = process.env.STRIPE_PRICE_ID;
      if (!price) return NextResponse.json({ error: "payments not configured" }, { status: 503 });
      form.mode = "payment";
      form["line_items[0][price]"] = price;
      form["payment_intent_data[statement_descriptor_suffix]"] = "AURAKIDS";
    }

    const session = await stripe("/checkout/sessions", { form });
    if (!session?.url) return NextResponse.json({ error: "checkout failed" }, { status: 502 });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("Stripe checkout error:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "checkout failed" }, { status: 502 });
  }
}
