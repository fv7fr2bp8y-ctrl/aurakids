import IntlPage, { intlMetadata } from "@/components/IntlPage";

export const metadata = intlMetadata("en", "main");

export default function Page() {
  return <IntlPage lang="en" kind="main" />;
}
