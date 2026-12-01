import { NextRequest, NextResponse } from "next/server";
import { requireSameOrigin } from "@/lib/originCheck";
import { dataPut } from "@/lib/blobStore";

// "Report this content" for stories and comics made by the AI (Google Play
// AI-Generated Content and Families policies, 01.12.2026). Each report is kept
// as one private record (reports/<id>.json) and one log line, so Spas can see
// it in /admin or with: vercel logs -q "ak-report".

const REASONS = new Set(["scary", "inappropriate", "mistake", "other"]);
const cut = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");

export async function POST(req: NextRequest) {
  const blocked = requireSameOrigin(req);
  if (blocked) return blocked;
  try {
    const b = await req.json();
    const kind = b?.kind === "comic" ? "comic" : "story";
    const reason = REASONS.has(b?.reason) ? b.reason : "other";
    const pics = Array.isArray(b?.images) ? b.images.slice(0, 8).map((u: unknown) => cut(u, 500)) : [];
    const id = `${new Date().toISOString().replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 8)}`;
    const rec = {
      id, kind, reason,
      note: cut(b?.note, 500),
      lang: cut(b?.lang, 5),
      title: cut(b?.title, 200),
      text: cut(b?.text, 12000),
      images: pics,
      app: cut(b?.app, 40),
      at: new Date().toISOString(),
    };
    console.log(`ak-report ${kind} ${reason} ${id} ${rec.title}`);
    await dataPut(`reports/${id}.json`, JSON.stringify(rec));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
}
