import { NextRequest, NextResponse } from "next/server";
import { requireSameOrigin } from "@/lib/originCheck";
import { dataGet, dataPut } from "@/lib/blobStore";
import { GOOGLE_CLIENT_ID } from "@/lib/googleAuth";
import { getEntitlement } from "@/lib/billing";
import { getLibraryFile, putLibraryFile } from "@/lib/supabase";

// "Continue with Google" (29.11.2026). The browser gets an ID token from
// Google; Google checks it here (tokeninfo), and the Google account is tied to
// a family code. The family code stays the key for the library and the
// subscription, so nothing else on the server had to change.
// Kept per account (private data store): the family code, e-mail, name.
const CODE = /^[A-Z0-9-]{8,40}$/;

interface Account { code: string; email: string; name: string; created: string }

export async function POST(req: NextRequest) {
  const blocked = requireSameOrigin(req);
  if (blocked) return blocked;
  const body = await req.json().catch(() => ({}));
  const credential = String(body?.credential || "");
  const current = String(body?.code || "").toUpperCase();
  if (!credential || credential.length > 4096) return NextResponse.json({ error: "bad request" }, { status: 400 });

  // Google verifies the signature and expiry; we check it was meant for us.
  const r = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`, { cache: "no-store" });
  if (!r.ok) return NextResponse.json({ error: "invalid token" }, { status: 401 });
  const t = await r.json() as { aud?: string; iss?: string; sub?: string; email?: string; email_verified?: string | boolean; name?: string; picture?: string; exp?: string };
  const issOk = t.iss === "accounts.google.com" || t.iss === "https://accounts.google.com";
  if (t.aud !== GOOGLE_CLIENT_ID || !issOk || !t.sub || Number(t.exp || 0) * 1000 < Date.now()) {
    return NextResponse.json({ error: "invalid token" }, { status: 401 });
  }

  const path = `accounts/google-${t.sub}.json`;
  let acc: Account | null = null;
  const saved = await dataGet(path);
  if (saved) { try { acc = JSON.parse(saved); } catch { acc = null; } }

  if (!acc) {
    if (!CODE.test(current)) return NextResponse.json({ error: "no code" }, { status: 400 });
    acc = { code: current, email: t.email || "", name: t.name || "", created: new Date().toISOString() };
    const ok = await dataPut(path, JSON.stringify(acc));
    if (!ok) return NextResponse.json({ error: "save failed" }, { status: 502 });
  } else if (CODE.test(current) && current !== acc.code) {
    // This device already pays under its own code while the account's code
    // does not: the account moves to the paying code (and brings its stories),
    // so nobody loses a subscription by signing in.
    const [here, there] = await Promise.all([getEntitlement(current), getEntitlement(acc.code)]);
    if (here.paid && !there.paid) {
      type Item = { id: string; date?: string };
      const [a, b] = await Promise.all([getLibraryFile(acc.code), getLibraryFile(current)]);
      const byId = new Map<string, Item>();
      for (const i of [...((a ?? []) as Item[]), ...((b ?? []) as Item[])]) if (i?.id) byId.set(i.id, i);
      const merged = [...byId.values()].sort((x, y) => ((x.date || "") < (y.date || "") ? 1 : -1)).slice(0, 100);
      await putLibraryFile(current, merged);
      acc = { ...acc, code: current };
      await dataPut(path, JSON.stringify(acc));
    }
  }

  return NextResponse.json({
    code: acc.code,
    switched: acc.code !== current,
    name: t.name || acc.name || "",
    email: t.email || acc.email || "",
    picture: t.picture || "",
  });
}
