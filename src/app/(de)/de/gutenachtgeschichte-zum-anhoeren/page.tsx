import NightApp from "@/components/NightApp";
import { nightMetadata } from "@/lib/nightPages";
import { isWinter } from "@/lib/nightWinter";
import { NIKI_INTL } from "@/lib/nightStoryIntl";

export const metadata = nightMetadata("de");

// ?v=a opens the page without counting the visit (for us).
export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v } = await searchParams;
  return <NightApp preview={!!v} winter={isWinter(v)} lang="de" text={NIKI_INTL.de} />;
}
