import IntlPage, { intlMetadata } from "@/components/IntlPage";

export const metadata = intlMetadata("en", "xmas");

export default function Page() {
  return <IntlPage lang="en" kind="xmas" />;
}
