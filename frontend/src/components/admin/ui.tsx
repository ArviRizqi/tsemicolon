import Link from "next/link";

export function Pager({ base, params, page, total, size }: {
  base: string;
  params: Record<string, string>;
  page: number;
  total: number;
  size: number;
}) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages <= 1) return null;
  const href = (p: number) => {
    const qs = new URLSearchParams({ ...params, page: String(p) });
    return `${base}?${qs}`;
  };
  const cls = "inline-flex min-h-10 items-center rounded-full border border-ink/40 px-4 text-sm hover:border-ink";
  return (
    <nav aria-label="Halaman" className="mt-6 flex items-center justify-between gap-3 text-sm">
      {page > 1 ? <Link href={href(page - 1)} className={cls}>← Sebelumnya</Link> : <span />}
      <span>Halaman {page} dari {pages}</span>
      {page < pages ? <Link href={href(page + 1)} className={cls}>Berikutnya →</Link> : <span />}
    </nav>
  );
}

export function FilterForm({ q, name, value, options, placeholder }: {
  q: string;
  name: string;
  value: string;
  options: [string, string][];
  placeholder: string;
}) {
  return (
    <form method="get" className="mb-6 flex flex-wrap items-center gap-2">
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-h-10 min-w-0 flex-1 rounded-full border border-ink/40 bg-paper px-4 text-sm"
      />
      <select name={name} defaultValue={value} aria-label="Saring" className="min-h-10 rounded-full border border-ink/40 bg-paper px-3 text-sm">
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
      <button type="submit" className="min-h-10 rounded-full bg-ink px-5 text-sm font-medium text-paper">Cari</button>
    </form>
  );
}

export const fmtDate = (d: Date | string) =>
  new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(d));

export const excerpt = (text: string | null | undefined, n = 90) => {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n)}…` : t;
};

export const reasonText: Record<string, string> = {
  plagiarism: "Plagiat",
  spam: "Spam",
  harassment: "Pelecehan",
  other: "Lainnya",
};

export const actionText: Record<string, string> = {
  "post.hide": "menyembunyikan tulisan",
  "post.restore": "memulihkan tulisan",
  "post.delete": "menghapus tulisan",
  "comment.delete": "menghapus komentar",
  "thread.delete": "menghapus topik",
  "report.resolve": "menyelesaikan laporan",
  "report.dismiss": "mengabaikan laporan",
  "user.suspend": "menonaktifkan akun",
  "user.unsuspend": "mengaktifkan akun",
  "user.promote": "menjadikan admin",
  "user.demote": "mencabut admin",
};
