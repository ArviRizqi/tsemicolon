import type { Metadata } from "next";
import { StaticPage } from "@/components/ui/StaticPage";
import { getCopy } from "@/i18n/get-copy";
import { languageAlternates } from "@/i18n/metadata";
import { getLocale } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const page = getCopy(locale).pages.contact;
  return { title: page.title, description: page.intro, alternates: languageAlternates(locale, "/kontak") };
}

export default async function ContactPage() {
  const locale = await getLocale();
  const page = getCopy(locale).pages.contact;
  // Alamat diatur lewat environment variable; tidak ditulis di kode.
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <StaticPage content={{ title: page.title, intro: page.intro }}>
      <p className="mt-10 text-[17px]">
        {email ? (
          <>
            <span className="text-muted">{page.emailLabel}: </span>
            <a href={`mailto:${email}`} className="underline">{email}</a>
          </>
        ) : (
          <span className="text-muted">{page.noEmail}</span>
        )}
      </p>
    </StaticPage>
  );
}
