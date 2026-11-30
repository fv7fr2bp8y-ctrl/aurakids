// Where a visitor came from (30.11.2026), so the Google Ads visitors can be
// counted apart from everyone else. Only a short label is kept on the device:
// "ads" when the address had gclid/gbraid/wbraid or utm_source=google with a
// paid medium, otherwise the utm_source if there was one, otherwise "other".
// The gclid itself is never stored or sent anywhere by us.

const KEY = "ak-src";
const DAYS = 30;

export type Source = { s: string; c: string; t: number };

const clean = (v: string | null, max = 30) =>
  (v || "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, max);

// Call on page load. A new tagged visit replaces the old label; a plain visit
// keeps what was there (an ad visitor who comes back later still counts as ads).
export function captureSource(): void {
  try {
    const q = new URLSearchParams(window.location.search);
    const clickId = q.get("gclid") || q.get("gbraid") || q.get("wbraid");
    const utm = clean(q.get("utm_source"));
    const medium = clean(q.get("utm_medium"));
    let s = "";
    if (clickId || (utm === "google" && /cpc|ppc|paid|ads/.test(medium))) s = "ads";
    else if (utm) s = `utm-${utm}`;
    if (!s) return;
    const v: Source = { s, c: clean(q.get("utm_campaign"), 40), t: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch { /* storage blocked: counts as "other" */ }
}

export function getSource(): Source {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null") as Source | null;
    if (v && typeof v.s === "string" && Date.now() - v.t < DAYS * 864e5) return v;
  } catch { /* ignore */ }
  return { s: "other", c: "", t: 0 };
}

// Two buckets for the counters: the ad, and everything else.
export function sourceBucket(): "ads" | "other" {
  return getSource().s === "ads" ? "ads" : "other";
}
