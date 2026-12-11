import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ActionButton } from "@/components/admin/ActionButton";
import { Pager, excerpt, fmtDate, reasonText } from "@/components/admin/ui";
import { localizedHref } from "@/i18n/config";
import { getLocale } from "@/i18n/server";
import { PAGE_SIZE, getAdminReports, pageParam, requireAdminPage, strParam } from "@/lib/admin-data";

export default function ReportsPage(props: PageProps<"/[locale]/admin/laporan">) {
  return (
    <Suspense fallback={<p aria-busy="true">Memuat…</p>}>
      <Reports searchParams={props.searchParams} />
    </Suspense>
  );
}

const statuses = [
  ["OPEN", "Terbuka"],
  ["RESOLVED", "Selesai"],
  ["DISMISSED", "Diabaikan"],
] as const;

async function Reports({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  await requireAdminPage();
  const locale = await getLocale();
  const sp = await searchParams;
  const status = statuses.find(([s]) => s === strParam(sp.status))?.[0] ?? "OPEN";
  const page = pageParam(sp.page);
  const { total, rows } = await getAdminReports(status, page);

  return (
    <>
      <div className="mb-6 flex gap-2">
        {statuses.map(([s, label]) => (
          <Link
            key={s}
            href={localizedHref(locale, `/admin/laporan?status=${s}`)}
            aria-current={s === status ? "page" : undefined}
            className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm ${
              s === status ? "border-ink bg-ink text-paper" : "border-ink/40"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>
      <p className="mb-4 text-sm">{total} laporan</p>
      {rows.length === 0 && <p>Tidak ada laporan.</p>}
      <ul className="space-y-4">
        {rows.map((r) => {
          const kind = r.post ? "Tulisan" : r.comment ? "Komentar" : "Topik diskusi";
          const content = r.post
            ? r.post.title ?? r.post.body
            : r.comment
              ? r.comment.body
              : `${r.thread?.title ?? ""} — ${r.thread?.body ?? ""}`;
          const author = r.post?.author.username ?? r.comment?.author.username ?? r.thread?.author.username ?? "?";
          const link = r.post
            ? `/tulisan/${r.post.slug}`
            : r.comment?.post
              ? `/tulisan/${r.comment.post.slug}`
              : r.thread
                ? `/diskusi/${r.thread.book.slug}`
                : null;
          return (
            <li key={r.id} className="rounded-lg border border-ink/30 p-4">
              <p className="text-xs">
                <strong>{reasonText[r.reason] ?? r.reason}</strong> · {kind} oleh @{author} · dilaporkan @{r.reporter.username} · {fmtDate(r.createdAt)}
                {r.post?.deletedAt && " · sudah disembunyikan"}
              </p>
              <p className="mt-2 text-sm">{excerpt(content, 220)}</p>
              {r.note && <p className="mt-2 border-l-2 border-ink/40 pl-3 text-sm italic">“{excerpt(r.note, 200)}”</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {link && (
                  <Link href={localizedHref(locale, link)} className="text-sm underline" target="_blank">
                    Buka
                  </Link>
                )}
                {r.status === "OPEN" && (
                  <>
                    <ActionButton
                      label={r.post ? "Sembunyikan" : "Hapus"}
                      danger
                      confirmText={r.post ? "Sembunyikan tulisan ini dari publik?" : "Hapus konten ini secara permanen?"}
                      op="takeDown" args={[r.id]}
                    />
                    <ActionButton label="Abaikan" op="resolveReport" args={[r.id, "DISMISSED"]} />
                    <ActionButton label="Tandai selesai" op="resolveReport" args={[r.id, "RESOLVED"]} />
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <Pager base={localizedHref(locale, "/admin/laporan")} params={{ status }} page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
