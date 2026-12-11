import Link from "next/link";
import { localizedHref, splitLocalePath, type Locale } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  const { path } = splitLocalePath(pathname);
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}

/**
 * Tampilan murni navigasi utama. Dipakai oleh NavLinks (yang tahu path aktif)
 * dan sebagai fallback Suspense (tanpa penanda aktif).
 */
export function NavLinksView({
  pathname,
  locale,
}: {
  pathname: string | null;
  locale: Locale;
}) {
  const copy = getCopy(locale);
  const items = [
    { path: "/", label: copy.nav.home },
    { path: "/jelajahi", label: copy.nav.explore },
    { path: "/diskusi", label: copy.nav.discussions },
    { path: "/koleksi", label: copy.nav.collections },
  ];

  return (
    <nav aria-label={copy.nav.label} className="flex flex-wrap gap-x-7 text-[15px]">
      {items.map((item) => {
        const active = isActive(pathname, item.path);
        return (
          <Link
            key={item.path}
            href={localizedHref(locale, item.path)}
            aria-current={active ? "page" : undefined}
            className={`inline-block border-b-2 py-3 ${
              active
                ? "border-ink font-medium text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
