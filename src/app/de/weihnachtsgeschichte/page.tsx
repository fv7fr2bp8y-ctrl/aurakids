import IntlPage, { intlMetadata } from "@/components/IntlPage";

export const metadata = intlMetadata("de", "xmas");

export default function Page() {
  return <IntlPage lang="de" kind="xmas" />;
}
