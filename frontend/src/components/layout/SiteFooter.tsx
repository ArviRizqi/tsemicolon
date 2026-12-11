import Link from "next/link";
import { localizedHref } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { getLocale } from "@/i18n/server";

export async function SiteFooter() {
  const locale = await getLocale();
  const copy = getCopy(locale);
  const links = [
    { path: "/tentang", label: copy.footer.about },
    { path: "/pedoman", label: copy.footer.guidelines },
    { path: "/kontak", label: copy.footer.contact },
  ];

  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-8 text-sm text-muted">
        <span>© 2026 {copy.siteName}</span>
        <nav aria-label={copy.footer.label} className="flex flex-wrap gap-x-6">
          {links.map((link) => (
            <Link
              key={link.path}
              href={localizedHref(locale, link.path)}
              className="inline-flex min-h-11 items-center hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
