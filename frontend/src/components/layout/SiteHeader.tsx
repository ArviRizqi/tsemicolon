import Link from "next/link";
import { Suspense } from "react";
import { localizedHref } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { getLocale } from "@/i18n/server";
import { AuthNav } from "./AuthNav";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { NavLinks } from "./NavLinks";
import { NavLinksView } from "./NavLinksView";
import { ThemeToggle } from "./ThemeToggle";

export async function SiteHeader() {
  const locale = await getLocale();
  const copy = getCopy(locale);

  return (
    <header className="masthead border-b border-line">
      <div className="mx-auto flex min-h-[72px] max-w-page flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6">
        <Link
          href={localizedHref(locale, "/")}
          className="wordmark font-serif text-[28px] font-semibold tracking-tight"
        >
          <span aria-hidden>;</span>{copy.siteName}
        </Link>

        {/* usePathname perlu Suspense; fallback menampilkan menu tanpa penanda aktif. */}
        <Suspense fallback={<NavLinksView pathname={null} locale={locale} />}>
          <NavLinks />
        </Suspense>

        <div className="flex items-center gap-1">
          <Suspense fallback={null}>
            <LocaleSwitcher />
          </Suspense>
          <ThemeToggle />
          <AuthNav />
        </div>
      </div>
    </header>
  );
}
