import type { Metadata } from "next";
import { StaticPage } from "@/components/ui/StaticPage";
import { getCopy } from "@/i18n/get-copy";
import { languageAlternates } from "@/i18n/metadata";
import { getLocale } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const page = getCopy(locale).pages.guidelines;
  return { title: page.title, description: page.intro, alternates: languageAlternates(locale, "/pedoman") };
}

export default async function Page() {
  const locale = await getLocale();
  return <StaticPage content={getCopy(locale).pages.guidelines} />;
}
