"use client";

import { useCopy } from "@/i18n/LocaleProvider";

/** Nomor halaman yang ditampilkan: pertama, terakhir, dan sekitar halaman aktif. */
function visiblePages(page: number, total: number): (number | "gap")[] {
  const keep = new Set([1, total, page - 1, page, page + 1]);
  const sorted = [...keep].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

const item =
  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-3 text-sm";

/** Navigasi halaman. Tidak dirender bila hanya ada satu halaman. */
export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  const copy = useCopy();
  if (totalPages <= 1) return null;

  return (
    <nav aria-label={copy.pagination.label} className="mt-10 flex flex-wrap items-center gap-1">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={`${item} border border-line-strong hover:border-ink disabled:opacity-40 disabled:hover:border-line-strong`}
      >
        {copy.pagination.previous}
      </button>

      <ul className="flex flex-wrap items-center gap-1">
        {visiblePages(page, totalPages).map((n, i) =>
          n === "gap" ? (
            <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted">
              …
            </li>
          ) : (
            <li key={n}>
              <button
                type="button"
                aria-label={copy.pagination.goTo(n)}
                aria-current={n === page ? "page" : undefined}
                onClick={() => onChange(n)}
                className={`${item} ${
                  n === page ? "bg-ink font-medium text-paper" : "text-ink hover:bg-soft"
                }`}
              >
                {n}
              </button>
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={`${item} border border-line-strong hover:border-ink disabled:opacity-40 disabled:hover:border-line-strong`}
      >
        {copy.pagination.next}
      </button>

      <p className="sr-only" role="status">
        {copy.pagination.status(page, totalPages)}
      </p>
    </nav>
  );
}
