import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ActionButton } from "@/components/admin/ActionButton";
import { FilterForm, Pager, fmtDate } from "@/components/admin/ui";
import { localizedHref } from "@/i18n/config";
import { getLocale } from "@/i18n/server";
import { PAGE_SIZE, getAdminUsers, pageParam, requireAdminPage, strParam } from "@/lib/admin-data";

export default function UsersPage(props: PageProps<"/[locale]/admin/pengguna">) {
  return (
    <Suspense fallback={<p aria-busy="true">Memuat…</p>}>
      <Users searchParams={props.searchParams} />
    </Suspense>
  );
}

const filters = [["all", "Semua"], ["suspended", "Dinonaktifkan"], ["admin", "Admin"]] as [string, string][];

async function Users({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const me = await requireAdminPage();
  const locale = await getLocale();
  const sp = await searchParams;
  const q = strParam(sp.q);
  const filter = (filters.find(([s]) => s === strParam(sp.filter))?.[0] ?? "all") as "all" | "suspended" | "admin";
  const page = pageParam(sp.page);
  const { total, rows } = await getAdminUsers(q, filter, page);

  return (
    <>
      <FilterForm q={q} name="filter" value={filter} options={filters} placeholder="Cari username, email, atau nama" />
      <p className="mb-4 text-sm">{total} pengguna</p>
      {rows.length === 0 && <p>Tidak ada pengguna.</p>}
      <ul className="divide-y divide-ink/15">
        {rows.map((u) => {
          const isMe = u.username === me.username;
          const suspended = !!u.suspendedAt;
          const admin = u.role === "ADMIN";
          return (
            <li key={u.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <p className="break-words text-sm font-medium">
                  <Link href={localizedHref(locale, `/penulis/${u.username}`)} className="underline" target="_blank">
                    {u.displayName}
                  </Link>{" "}
                  <span className="font-normal">@{u.username}</span>
                  {admin && " · ADMIN"}
                  {suspended && " · DINONAKTIFKAN"}
                  {isMe && " · (Anda)"}
                </p>
                <p className="break-all text-xs">
                  {u.email} · bergabung {fmtDate(u.createdAt)} · {u._count.posts} tulisan · {u._count.comments} komentar
                </p>
              </div>
              {!isMe && (
                <div className="flex shrink-0 flex-wrap items-start gap-2">
                  {!admin && (
                    <ActionButton
                      label={suspended ? "Aktifkan" : "Nonaktifkan"}
                      danger={!suspended}
                      confirmText={suspended ? undefined : `Nonaktifkan @${u.username}? Ia langsung keluar dan tidak bisa masuk lagi.`}
                      op="setUserSuspended" args={[u.id, !suspended]}
                    />
                  )}
                  {!suspended && (
                    <ActionButton
                      label={admin ? "Cabut admin" : "Jadikan admin"}
                      confirmText={admin ? `Cabut peran admin @${u.username}?` : `Jadikan @${u.username} admin? Ia bisa mengelola semua tulisan dan pengguna.`}
                      op="setUserRole" args={[u.id, admin ? "USER" : "ADMIN"]}
                    />
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <Pager base={localizedHref(locale, "/admin/pengguna")} params={{ q, filter }} page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
