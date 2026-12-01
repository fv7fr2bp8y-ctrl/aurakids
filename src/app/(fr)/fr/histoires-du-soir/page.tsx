import IntlPage, { intlMetadata } from "@/components/IntlPage";

export const metadata = intlMetadata("fr", "main");

export default function Page() {
  return <IntlPage lang="fr" kind="main" />;
}
