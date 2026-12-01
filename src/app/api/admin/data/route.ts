import { NextRequest, NextResponse } from "next/server";
import { list } from "@vercel/blob";
import { dataGet, dataList } from "@/lib/blobStore";

// Admin overview: cached stories, pictures and voice files (Vercel Blob since
// 29.11.2026).
export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key");
  if (!key || key !== process.env.ADMIN_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const storeId = process.env.BLOB_STORE_ID;
  if (!storeId) return NextResponse.json({ error: "No media store" }, { status: 503 });

  const [names, reportNames, imagesRes, audioRes] = await Promise.all([
    dataList("stories"),
    dataList("reports"),
    list({ prefix: "images/", limit: 200, storeId }),
    list({ prefix: "audio/", limit: 200, storeId }),
  ]);
  const stories = (await Promise.all(names.slice(0, 200).map(async (n) => {
    const s = await dataGet(`stories/${n}`);
    try { return s ? { cache_key: n.replace(/\.json$/, ""), ...JSON.parse(s) } : null; } catch { return null; }
  }))).filter(Boolean);

  // Reports from the "Report inappropriate content" button, newest first.
  const reports = (await Promise.all(reportNames.sort().reverse().slice(0, 100).map(async (n) => {
    const s = await dataGet(`reports/${n}`);
    try { return s ? JSON.parse(s) : null; } catch { return null; }
  }))).filter(Boolean);

  const byDate = <T extends { uploadedAt: Date }>(a: T, b: T) => +b.uploadedAt - +a.uploadedAt;
  return NextResponse.json({
    stories,
    reports,
    images: imagesRes.blobs.sort(byDate).map((f) => ({ name: f.pathname.slice(7), url: f.url, size: f.size })),
    audio: audioRes.blobs.sort(byDate).map((f) => ({ name: f.pathname.slice(6), url: f.url, size: f.size })),
  });
}
