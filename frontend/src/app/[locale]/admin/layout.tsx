import type { Metadata } from "next";
import Link from "next/link";
import { localizedHref } from "@/i18n/config";
import { getLocale } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const tabs = [
  ["/admin", "Ringkasan"],
  ["/admin/laporan", "Laporan"],
  ["/admin/tulisan", "Tulisan"],
  ["/admin/pengguna", "Pengguna"],
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="mb-4 text-2xl font-semibold">Admin</h1>
      <nav aria-label="Menu admin" className="mb-8 flex flex-wrap gap-2 border-b border-ink/20 pb-4">
        {tabs.map(([href, label]) => (
          <Link
            key={href}
            href={localizedHref(locale, href)}
            className="inline-flex min-h-10 items-center rounded-full border border-ink/40 px-4 text-sm font-medium hover:bg-ink hover:text-paper"
          >
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
