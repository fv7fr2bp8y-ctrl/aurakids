import IntlPage, { intlMetadata } from "@/components/IntlPage";

export const metadata = intlMetadata("ru", "xmas");

export default function Page() {
  return <IntlPage lang="ru" kind="xmas" />;
}
