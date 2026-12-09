import { NextRequest, NextResponse } from "next/server";
import { getEntitlement, stripe } from "@/lib/billing";

// Has this family code paid for full access? Used to restore the unlock on
// other devices (the code travels with the library restore).
const CODE = /^[A-Z0-9-]{8,40}$/;

export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") || "").toUpperCase();
  if (!CODE.test(code)) return NextResponse.json({ unlocked: false });
  const ent = await getEntitlement(code);
  // Web trial without a card: the library asks for one before the trial ends.
  let needsCard = false;
  if (ent.paid && ent.kind === "trial" && ent.sub.customer && ent.sub.customer !== "google-play") {
    try {
      const sub = await stripe(`/subscriptions/${ent.sub.subId}?expand[]=customer`);
      needsCard = !sub?.default_payment_method && !sub?.customer?.invoice_settings?.default_payment_method;
    } catch { /* leave false */ }
  }
  return NextResponse.json({
    trialEnd: ent.paid && ent.kind === "trial" ? ent.sub.trialEnd : null,
    needsCard,
    unlocked: ent.paid,
    plan: ent.paid ? ent.kind : null,
    renews: ent.paid && ent.kind !== "lifetime" ? ent.sub.periodEnd : null,
    store: ent.paid && ent.kind !== "lifetime" && ent.sub.customer === "google-play" ? "play" : ent.paid ? "web" : null,
  }, { headers: { "Cache-Control": "no-store" } });
}
