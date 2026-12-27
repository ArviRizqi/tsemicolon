import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { localizedHref } from "@/i18n/config";
import { getLocale } from "@/i18n/server";
import { getAdminOverview, requireAdminPage } from "@/lib/admin-data";
import { actionText, fmtDate } from "@/components/admin/ui";

export default function AdminHome() {
  return (
    <Suspense fallback={<p aria-busy="true">Memuat…</p>}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  await connection();
  await requireAdminPage();
  const locale = await getLocale();
  const o = await getAdminOverview();
  const stats: [string, number, string?][] = [
    ["Laporan terbuka", o.openReports, "/admin/laporan"],
    ["Tulisan tayang", o.posts, "/admin/tulisan"],
    ["Tulisan disembunyikan", o.hidden, "/admin/tulisan?state=hidden"],
    ["Pengguna", o.users, "/admin/pengguna"],
    ["Akun dinonaktifkan", o.suspended, "/admin/pengguna?filter=suspended"],
    ["Komentar", o.comments],
    ["Topik diskusi", o.threads],
  ];
  return (
    <>
      <ul className="desk-stats grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(([label, n, href]) => (
          <li key={label} className="rounded-lg border border-ink/30 p-4">
            <p className="text-3xl font-semibold tabular-nums">{n}</p>
            <p className="mt-1 text-sm">
              {href ? <Link href={localizedHref(locale, href)} className="underline">{label}</Link> : label}
            </p>
          </li>
        ))}
      </ul>

      <details open className="desk-log"><summary>Tindakan terakhir ({o.logs.length})</summary>
      {o.logs.length === 0 ? (
        <p className="text-sm">Belum ada tindakan admin.</p>
      ) : (
        <ul className="divide-y divide-ink/15 text-sm">
          {o.logs.map((l) => (
            <li key={l.id} className="py-2">
              <span className="font-medium">@{l.adminUsername}</span> {actionText[l.action] ?? l.action}
              {l.summary && <span> · {l.summary}</span>}
              <span className="block text-xs opacity-70">{fmtDate(l.createdAt)}</span>
            </li>
          ))}
        </ul>
      )}
      </details>
    </>
  );
}
