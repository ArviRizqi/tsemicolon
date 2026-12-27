"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useId, useRef, useTransition, type ReactNode } from "react";
import { ReadingCard } from "./ReadingCard";
import "./journal.css";
import { Pagination } from "@/components/ui/Pagination";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { filtersToQuery, type PostFilters } from "@/lib/filters";
import type { LangFilter, Post, PostType, TypeFilter } from "@/lib/types";

const typeOrder: PostType[] = ["poem", "prose", "quote"];

/**
 * Baris filter + daftar tulisan + panel samping. Filter dan halaman tersimpan
 * di URL (?type=&lang=&page=) dan diterapkan di server (query ke database);
 * komponen ini hanya mengubah URL. Panel samping (`aside`) dirender di server
 * lalu dioper sebagai slot.
 */
export function HomeFeed({
  posts,
  total,
  page,
  pageCount,
  filters,
  aside,
}: {
  posts: Post[];
  total: number;
  page: number;
  pageCount: number;
  filters: Pick<PostFilters, "type" | "lang">;
  aside: ReactNode;
}) {
  const [magazine, setMagazine] = useState(true);
  const copy = useCopy();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const languageSelectId = useId();
  const listRef = useRef<HTMLElement>(null);
  const previousPage = useRef(page);

  // Setelah pindah halaman, kembali ke awal daftar (bukan saat pertama dimuat).
  useEffect(() => {
    if (previousPage.current !== page) {
      previousPage.current = page;
      listRef.current?.scrollIntoView({ block: "start" });
    }
  }, [page]);

  function go(next: Partial<Pick<PostFilters, "type" | "lang" | "page">>) {
    const query = filtersToQuery({ ...filters, page: 1, ...next });
    startTransition(() => router.replace(`${pathname}${query}`, { scroll: false }));
  }

  const typeTabs: { value: TypeFilter; label: string }[] = [
    { value: "all", label: copy.feed.allTypes },
    ...typeOrder.map((value) => ({ value, label: copy.types[value] })),
  ];
  const languageOptions: { value: LangFilter; label: string }[] = [
    { value: "all", label: copy.feed.allLanguages },
    { value: "id", label: copy.languages.id },
    { value: "en", label: copy.languages.en },
  ];

  return (
    <div className="journal mx-auto max-w-page px-6 pb-20">
      <div className="issue-heading">
        <h2>{locale === "id" ? "Lembar terbaru" : "Latest pages"}</h2>
        <span aria-hidden="true">✳</span>
      </div>
      <div className="feed-controls flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line">
        <div role="group" aria-label={copy.feed.typeGroupLabel} className="flex flex-wrap gap-x-1">
          {typeTabs.map((tab) => {
            const active = filters.type === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => go({ type: tab.value })}
                className={`min-h-12 border-b-2 text-[15px] ${
                  active
                    ? "border-ink font-medium text-ink"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-sm text-muted">
          <label className="sr-only" htmlFor={languageSelectId}>{copy.feed.languageLabel}</label>
          <select
            id={languageSelectId}
            value={filters.lang}
            onChange={(event) => go({ lang: event.target.value as LangFilter })}
            className="min-h-10 rounded-full border border-line bg-paper px-3 text-sm text-ink"
          >
            {languageOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <div className="layout-picker" role="group" aria-label={locale === "id" ? "Tata letak" : "Layout"}>
            {[true,false].map(grid => {
              const label = grid ? (locale === "id" ? "Majalah" : "Magazine") : (locale === "id" ? "Satu kolom" : "Single column");
              return <button key={label} title={label} aria-label={label} aria-pressed={magazine === grid} onClick={() => setMagazine(grid)}>
                <svg aria-hidden width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d={grid ? "M2 2h6v8H2zM12 2h6v5h-6zM2 14h6v4H2zM12 11h6v7h-6z" : "M2 3h16v5H2zM2 12h16v5H2z"}/>
                </svg>
              </button>;
            })}
          </div>
        </div>
      </div>

      <div className={magazine ? "magazine" : "stream"}>
        <section
          ref={listRef}
          aria-busy={pending}
          className={`min-w-0 max-w-reading flex-[999_1_560px] scroll-mt-4 transition-opacity ${
            pending ? "opacity-60" : ""
          }`}
        >
          <p className="sr-only" role="status">
            {copy.feed.resultCount(total)}
          </p>
          {posts.length === 0 ? (
            <p className="py-16 text-muted">{copy.feed.empty}</p>
          ) : (
            <div className="issue">{posts.map(post => <ReadingCard key={post.id} post={post} locale={locale} />)}</div>
          )}
          <Pagination page={page} totalPages={pageCount} onChange={(next) => go({ page: next })} />
        </section>

        {aside}
      </div>
    </div>
  );
}
