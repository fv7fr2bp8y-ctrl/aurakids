import type { Metadata } from "next";
import NightApp from "@/components/NightApp";

const TITLE = "Приказки за лека нощ за слушане | AuraKids";
const DESC = "Пусни аудио приказка за лека нощ на български. Цяла, безплатно и без регистрация. После направи такава с името на детето си.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/prikazki-za-leka-nosht" },
  openGraph: {
    title: TITLE, description: DESC, url: "/prikazki-za-leka-nosht", siteName: "AuraKids", locale: "bg_BG", type: "website",
    images: [{ url: "/leka-nosht/niki-1.jpg", width: 960, height: 602, alt: "Ники гледа падащата звезда през прозореца" }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["/leka-nosht/niki-1.jpg"] },
};

// ?v=a opens the page without counting the visit (for us).
export default async function NightPage({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v } = await searchParams;
  return <NightApp preview={!!v} />;
}
