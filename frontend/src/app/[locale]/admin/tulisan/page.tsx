import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ActionButton } from "@/components/admin/ActionButton";
import { FilterForm, Pager, excerpt, fmtDate } from "@/components/admin/ui";
import { localizedHref } from "@/i18n/config";
import { getLocale } from "@/i18n/server";
import { PAGE_SIZE, getAdminPosts, pageParam, requireAdminPage, strParam } from "@/lib/admin-data";

export default function PostsPage(props: PageProps<"/[locale]/admin/tulisan">) {
  return (
    <Suspense fallback={<p aria-busy="true">Memuat…</p>}>
      <Posts searchParams={props.searchParams} />
    </Suspense>
  );
}

const states = [["all", "Semua"], ["visible", "Tayang"], ["hidden", "Disembunyikan"]] as [string, string][];
const typeText = { poem: "Puisi", prose: "Prosa", quote: "Kutipan" } as const;

async function Posts({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  await requireAdminPage();
  const locale = await getLocale();
  const sp = await searchParams;
  const q = strParam(sp.q);
  const state = (states.find(([s]) => s === strParam(sp.state))?.[0] ?? "all") as "all" | "visible" | "hidden";
  const page = pageParam(sp.page);
  const { total, rows } = await getAdminPosts(q, state, page);

  return (
    <>
      <FilterForm q={q} name="state" value={state} options={states} placeholder="Cari judul, isi, atau @penulis" />
      <p className="mb-4 text-sm">{total} tulisan</p>
      {rows.length === 0 && <p>Tidak ada tulisan.</p>}
      <ul className="divide-y divide-ink/15">
        {rows.map((p) => {
          const hidden = !!p.deletedAt;
          return (
            <li key={p.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs">
                  {typeText[p.type]} · {p.lang.toUpperCase()} · @{p.author.username} · {fmtDate(p.publishedAt)}
                  {hidden && " · DISEMBUNYIKAN"}
                  {p._count.reports > 0 && ` · ${p._count.reports} laporan terbuka`}
                </p>
                <p className="mt-1 break-words text-sm font-medium">
                  {hidden ? (
                    excerpt(p.title ?? p.body)
                  ) : (
                    <Link href={localizedHref(locale, `/tulisan/${p.slug}`)} className="underline" target="_blank">
                      {excerpt(p.title ?? p.body)}
                    </Link>
                  )}
                </p>
                {p.title && <p className="mt-1 break-words text-sm opacity-80">{excerpt(p.body, 140)}</p>}
              </div>
              <div className="flex shrink-0 flex-wrap items-start gap-2">
                <ActionButton
                  label={hidden ? "Pulihkan" : "Sembunyikan"}
                  op="setPostHidden" args={[p.id, !hidden]}
                  confirmText={hidden ? undefined : "Sembunyikan tulisan ini dari publik?"}
                />
                <ActionButton
                  label="Hapus"
                  danger
                  confirmText="Hapus PERMANEN tulisan ini beserta komentar dan Gema-nya? Tidak bisa dibatalkan."
                  op="deletePost" args={[p.id]}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <Pager base={localizedHref(locale, "/admin/tulisan")} params={{ q, state }} page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
