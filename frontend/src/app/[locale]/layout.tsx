import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { intlLocale, isLocale, locales } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { ViewerSync } from "@/components/layout/ViewerSync";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import "../globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://archive.arvrzq.my.id";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(
  props: LayoutProps<"/[locale]">,
): Promise<Metadata> {
  const { locale } = await props.params;
  if (!isLocale(locale)) return {};
  const copy = getCopy(locale);

  return {
    metadataBase: new URL(siteUrl),
    title: { default: copy.meta.title, template: `%s | ${copy.siteName}` },
    description: copy.meta.description,
    openGraph: {
      type: "website",
      siteName: copy.siteName,
      title: copy.meta.title,
      description: copy.meta.description,
      locale: intlLocale[locale].replace("-", "_"),
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

/**
 * Berjalan sinkron saat HTML di-parse, sebelum paint pertama: menetapkan
 * data-theme dari pilihan tersimpan, atau dari pengaturan sistem bila belum
 * ada pilihan. Mencegah kilatan tema (lihat panduan "Preventing Flash").
 */
const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})();`;

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const copy = getCopy(locale);

  return (
    // suppressHydrationWarning: skrip tema mengubah atribut <html> sebelum hidrasi.
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <LocaleProvider locale={locale}>
          <ViewerSync />
          <a
            href="#konten"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
          >
            {copy.skipToContent}
          </a>
          <SiteHeader />
          <main id="konten" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </LocaleProvider>
      </body>
    </html>
  );
}
