import NightApp from "@/components/NightApp";
import { nightMetadata } from "@/lib/nightPages";
import { isWinter } from "@/lib/nightWinter";

export const metadata = nightMetadata("bg");

// ?v=a opens the page without counting the visit (for us).
export default async function NightPage({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v } = await searchParams;
  return <NightApp preview={!!v} winter={isWinter(v)} />;
}
