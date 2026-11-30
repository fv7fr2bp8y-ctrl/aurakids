import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGift } from "@/lib/gifts";
import { GiftPending } from "@/components/GiftVoice";
import GiftStory from "@/components/GiftStory";

// The gift story page (30.11.2026): the keepsake a family bought for 4,99 €.
// Reached only through its random link; never indexed.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Коледна приказка | AuraKids",
  description: "Приказка, създадена специално за едно дете.",
  robots: { index: false, follow: false },
};

export default async function GiftPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const { id } = await params;
  const { new: fresh } = await searchParams;
  const gift = await getGift(id);
  if (!gift) notFound();
  if (gift.status !== "paid") return <GiftPending />;

  return <GiftStory gift={gift} fresh={fresh === "1"} />;
}
