"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";
import { GIFT_PRICE_CENTS } from "@/lib/giftConfig";

// Stripe sends a family that bought a gift story to /podarak/<id>?new=1
// (02.12.2026): count the purchase once (GA4 "purchase", imported into Google
// Ads as a conversion). The gift link and the child's name are never sent;
// a reload of the same page is not counted twice on this device.
export default function GiftPurchaseTracker({ id }: { id: string }) {
  useEffect(() => {
    const key = `ak-gift-counted-${id}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch { /* storage blocked: count anyway */ }
    trackEvent("purchase", { currency: "EUR", value: GIFT_PRICE_CENTS / 100, plan: "gift" });
  }, [id]);
  return null;
}
