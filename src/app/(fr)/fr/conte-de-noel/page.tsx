import IntlPage, { intlMetadata } from "@/components/IntlPage";

export const metadata = intlMetadata("fr", "xmas");

export default function Page() {
  return <IntlPage lang="fr" kind="xmas" />;
}
