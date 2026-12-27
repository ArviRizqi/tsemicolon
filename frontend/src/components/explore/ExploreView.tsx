"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { ReadingCard } from "@/components/feed/ReadingCard";
import "@/components/feed/journal.css";
import { Pagination } from "@/components/ui/Pagination";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { filtersToQuery, type PostFilters, type Sort } from "@/lib/filters";
import type { LangFilter, Post, PostType, TypeFilter } from "@/lib/types";

const typeOrder: PostType[] = ["poem", "prose", "quote"];

/**
 * Pencarian dan penyaringan. Seluruh filter ada di URL dan dijalankan di
 * database oleh halaman server; komponen ini hanya mengubah URL (kata
 * pencarian ditunda sebentar agar tidak mengirim kueri di setiap ketukan).
 */
export function ExploreView({
  posts,
  total,
  page,
  pageCount,
  popularTags,
  filters,
}: {
  posts: Post[];
  total: number;
  page: number;
  pageCount: number;
  popularTags: string[];
  filters: PostFilters;
}) {
  const [compact, setCompact] = useState(false);
  const copy = useCopy();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const ids = useId();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(filters.q);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const resultsRef = useRef<HTMLParagraphElement>(null);
  const previousPage = useRef(page);

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (previousPage.current !== page) {
      previousPage.current = page;
      resultsRef.current?.scrollIntoView({ block: "start" });
    }
  }, [page]);

  function go(next: Partial<PostFilters>) {
    const query = filtersToQuery({ ...filters, page: 1, ...next });
    startTransition(() => router.replace(`${pathname}${query}`, { scroll: false }));
  }

  function onSearch(value: string) {
    setQ(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go({ q: value }), 350);
  }

  const filtered = filters.q !== "" || filters.type !== "all" || filters.lang !== "all" || filters.tag !== "";
  function clearAll() {
    clearTimeout(timer.current);
    setQ("");
    go({ q: "", type: "all", lang: "all", tag: "" });
  }

  const selectClass = "min-h-11 rounded-lg border border-line-strong bg-paper px-3 text-sm text-ink";

  return (
    <div className="folio explore">
      <header className="folio-head">
        <small>01 / {locale === "id" ? "Atlas tulisan" : "Literary atlas"}</small>
      <h1 className="font-serif text-[40px] font-medium leading-tight tracking-tight">
        {copy.explore.title}
      </h1>
      <p className="mt-3 text-[17px] leading-relaxed text-muted">{copy.explore.intro}</p>
      </header>

      <form role="search" onSubmit={(event) => { event.preventDefault(); clearTimeout(timer.current); go({ q }); }} className="mt-8">
        <label htmlFor={`${ids}-q`} className="mb-2 block text-sm font-medium">
          {copy.explore.searchLabel}
        </label>
        <input
          id={`${ids}-q`}
          type="search"
          value={q}
          maxLength={100}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={copy.explore.searchPlaceholder}
          className="min-h-12 w-full rounded-lg border border-line-strong bg-paper px-4 text-base text-ink placeholder:text-muted"
        />

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
          <label className="flex items-center gap-3">
            {copy.explore.typeLabel}
            <select
              value={filters.type}
              onChange={(event) => go({ type: event.target.value as TypeFilter })}
              className={selectClass}
            >
              <option value="all">{copy.feed.allTypes}</option>
              {typeOrder.map((value) => (
                <option key={value} value={value}>
                  {copy.types[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-3">
            {copy.explore.languageLabel}
            <select
              value={filters.lang}
              onChange={(event) => go({ lang: event.target.value as LangFilter })}
              className={selectClass}
            >
              <option value="all">{copy.feed.allLanguages}</option>
              <option value="id">{copy.languages.id}</option>
              <option value="en">{copy.languages.en}</option>
            </select>
          </label>
          <label className="flex items-center gap-3">
            {copy.explore.sortLabel}
            <select
              value={filters.sort}
              onChange={(event) => go({ sort: event.target.value as Sort })}
              className={selectClass}
            >
              <option value="newest">{copy.explore.sortNewest}</option>
              <option value="echoed">{copy.explore.sortEchoed}</option>
            </select>
          </label>
        </div>
      </form>

      {popularTags.length > 0 && (
        <section aria-labelledby={`${ids}-tags`} className="folio-tags">
          <h2 id={`${ids}-tags`} className="text-sm font-medium">
            {copy.explore.tagsTitle}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {popularTags.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  aria-pressed={filters.tag === name}
                  onClick={() => go({ tag: filters.tag === name ? "" : name })}
                  className={`min-h-11 rounded-full border px-4 text-sm ${
                    filters.tag === name
                      ? "border-ink bg-ink text-paper"
                      : "border-line-strong text-ink hover:border-ink"
                  }`}
                >
                  #{name}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {filters.tag && !popularTags.includes(filters.tag) && (
        <p className="mt-4 text-sm">
          {copy.explore.activeTag(filters.tag)}{" "}
          <button type="button" onClick={() => go({ tag: "" })} className="underline">
            {copy.explore.clearTag}
          </button>
        </p>
      )}

      <div className="folio-bar">
      <p ref={resultsRef} role="status" className="scroll-mt-4 text-sm text-muted">
        {copy.explore.results(total)}
      </p>
      {filtered && <button onClick={clearAll}>{copy.explore.clearAll} ×</button>}
      <button className="folio-toggle" type="button" onClick={() => setCompact(!compact)}>
          {compact ? (locale === "id" ? "▧ Galeri" : "▧ Gallery") : (locale === "id" ? "☷ Daftar" : "☷ List")}
        </button>
      </div>

      <div aria-busy={pending} className={pending ? "opacity-60 transition-opacity" : "transition-opacity"}>
        {posts.length === 0 ? (
          <div className="py-12">
            <p className="text-muted">{copy.explore.empty}</p>
            {filtered && (
              <button type="button" onClick={clearAll} className="mt-4 min-h-11 underline">
                {copy.explore.clearAll}
              </button>
            )}
          </div>
        ) : (
          <>
            <div className={compact ? "folio-list" : "magazine"}>
              <div className="issue">
                {posts.map((post) => <ReadingCard key={post.id} post={post} locale={locale} />)}
              </div>
            </div>
            <Pagination page={page} totalPages={pageCount} onChange={(next) => go({ page: next })} />
          </>
        )}
      </div>
    </div>
  );
}
