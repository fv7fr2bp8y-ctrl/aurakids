import { NextRequest, NextResponse } from "next/server";
import { getLibraryFile, putLibraryFile } from "@/lib/supabase";
import { requireSameOrigin } from "@/lib/originCheck";

export const maxDuration = 30;

const CODE = /^[A-Z0-9-]{8,40}$/;

interface LibItem { id: string; date: string; [k: string]: unknown }

// GET ?code=... → the family's saved stories/comics.
export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") || "").toUpperCase();
  if (!CODE.test(code)) return NextResponse.json({ items: [] });
  const items = (await getLibraryFile(code)) as LibItem[] | null;
  return NextResponse.json({ items: items ?? [] });
}

// POST { code, item } → append one item (dedupe by id, newest first, cap 100).
export async function POST(req: NextRequest) {
  try {
    const { code: raw, item } = await req.json();
    const code = String(raw || "").toUpperCase();
    if (!CODE.test(code) || !item?.id) return NextResponse.json({ error: "bad request" }, { status: 400 });

    const existing = ((await getLibraryFile(code)) as LibItem[]) || [];
    const merged = [item as LibItem, ...existing.filter((x) => x.id !== item.id)].slice(0, 100);
    const ok = await putLibraryFile(code, merged);
    return ok ? NextResponse.json({ ok: true, count: merged.length }) : NextResponse.json({ error: "save failed" }, { status: 502 });
  } catch {
    return NextResponse.json({ error: "error" }, { status: 500 });
  }
}

// DELETE ?code=...&type=story|comic|both → remove the family's items of that
// type ("both" removes everything). Used by "Delete library" in the app.
export async function DELETE(req: NextRequest) {
  const blocked = requireSameOrigin(req);
  if (blocked) return blocked;
  const code = (req.nextUrl.searchParams.get("code") || "").toUpperCase();
  const type = req.nextUrl.searchParams.get("type") || "both";
  if (!CODE.test(code)) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const existing = ((await getLibraryFile(code)) as LibItem[]) || [];
  const keep = type === "story" || type === "comic" ? existing.filter((x) => x.type !== type) : [];
  const ok = await putLibraryFile(code, keep);
  console.log(`ak-library-delete ${type} ${existing.length - keep.length}`);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "delete failed" }, { status: 502 });
}
