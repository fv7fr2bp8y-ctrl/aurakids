import IntlPage, { intlMetadata } from "@/components/IntlPage";

export const metadata = intlMetadata("de", "main");

export default function Page() {
  return <IntlPage lang="de" kind="main" />;
}
