import type { MetadataRoute } from "next";
import { NIGHT_HREFLANG, NIGHT_LANGS, NIGHT_PATHS } from "@/lib/nightPages";
import { INTL_LANGS, PATHS, hreflang, type IntlKind } from "@/lib/intlPages";

// Public pages for Google Search Console (aurakids.fun is the verified property).
const BASE = "https://aurakids.fun";

// Each page of a language group lists all its versions (hreflang).
const langs = (kind: IntlKind) => ({ languages: Object.fromEntries(Object.entries(hreflang(kind)).map(([l, p]) => [l, `${BASE}${p}`])) });

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const intl: MetadataRoute.Sitemap = (["main", "xmas"] as IntlKind[]).flatMap((kind) => INTL_LANGS.map((l) => ({
    url: `${BASE}${PATHS[kind][l]}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8, alternates: langs(kind),
  })));
  return [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/prikazki`, lastModified: now, changeFrequency: "weekly", priority: 0.9, alternates: langs("main") },
    ...NIGHT_LANGS.map((l) => ({
      url: `${BASE}${NIGHT_PATHS[l]}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.9,
      alternates: { languages: Object.fromEntries(Object.entries(NIGHT_HREFLANG).map(([k, p]) => [k, `${BASE}${p}`])) },
    })),
    { url: `${BASE}/komiksi`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/koleda`, lastModified: now, changeFrequency: "weekly", priority: 0.9, alternates: langs("xmas") },
    { url: `${BASE}/usloviya`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${BASE}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${BASE}/de/agb`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${BASE}/de/datenschutz`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...intl,
  ];
}
