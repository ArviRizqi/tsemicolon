"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { useLocale } from "@/i18n/LocaleProvider";
import Link from "next/link";
import { localizedHref } from "@/i18n/config";

const tabs = [
  ["/admin", "Ringkasan"],
  ["/admin/laporan", "Laporan"],
  ["/admin/tulisan", "Tulisan"],
  ["/admin/pengguna", "Pengguna"],
] as const;

export function AdminNav() {
  const locale = useLocale();
  const segment = useSelectedLayoutSegment();
  return (
      <nav aria-label="Menu admin" className="folio-bar">
        {tabs.map(([href, label]) => (
          <Link
            key={href}
            aria-current={href === (segment ? "/admin/" + segment : "/admin") ? "page" : undefined}
            href={localizedHref(locale, href)}
            className="folio-toggle"
          >
            {label}
          </Link>
        ))}
      </nav>
  );
}
