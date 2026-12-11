"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useTransition, type ReactNode } from "react";
import { PostCard } from "@/components/post/PostCard";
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
    <div className="mx-auto max-w-page px-6 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-line">
        <div role="group" aria-label={copy.feed.typeGroupLabel} className="flex flex-wrap gap-x-7">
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
          <label htmlFor={languageSelectId}>{copy.feed.languageLabel}</label>
          <select
            id={languageSelectId}
            value={filters.lang}
            onChange={(event) => go({ lang: event.target.value as LangFilter })}
            className="min-h-11 rounded-lg border border-line-strong bg-paper px-3 text-sm text-ink"
          >
            {languageOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-start gap-x-[72px]">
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
            posts.map((post) => <PostCard key={post.id} post={post} locale={locale} />)
          )}
          <Pagination page={page} totalPages={pageCount} onChange={(next) => go({ page: next })} />
        </section>

        {aside}
      </div>
    </div>
  );
}
