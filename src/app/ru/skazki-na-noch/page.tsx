import IntlPage, { intlMetadata } from "@/components/IntlPage";

export const metadata = intlMetadata("ru", "main");

export default function Page() {
  return <IntlPage lang="ru" kind="main" />;
}
