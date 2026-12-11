import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeFeed } from "@/components/feed/HomeFeed";
import { HomeSidebar } from "@/components/feed/HomeSidebar";
import { getCopy } from "@/i18n/get-copy";
import { languageAlternates } from "@/i18n/metadata";
import { getLocale } from "@/i18n/server";
import { getBookSummaries, getWeeklyPrompt, queryPosts } from "@/lib/data";
import { parseFilters } from "@/lib/filters";
import { connection } from "next/server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { alternates: languageAlternates(locale, "/") };
}

export default async function HomePage(props: PageProps<"/[locale]">) {
  const locale = await getLocale();
  const copy = getCopy(locale);

  return (
    <>
      <section className="mx-auto max-w-page px-6 pb-10 pt-12 sm:pt-[72px]">
        <h1 className="max-w-[760px] font-serif text-[40px] font-normal leading-[1.1] tracking-[-0.02em] sm:text-[56px]">
          {copy.tagline}
        </h1>
        <p className="mt-6 max-w-[560px] text-[17px] leading-relaxed text-muted">
          {copy.heroText}
        </p>
      </section>

      {/* Bagian di bawah memakai database dan searchParams, jadi dirender saat diminta. */}
      <Suspense fallback={<div className="mx-auto min-h-[60vh] max-w-page px-6" aria-hidden="true" />}>
        <Feed searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function Feed({
  searchParams,
}: {
  searchParams: PageProps<"/[locale]">["searchParams"];
}) {
  await connection();
  const locale = await getLocale();
  const filters = parseFilters(await searchParams);
  const [result, prompt, books] = await Promise.all([
    queryPosts({
      type: filters.type === "all" ? undefined : filters.type,
      lang: filters.lang === "all" ? undefined : filters.lang,
      page: filters.page,
    }),
    getWeeklyPrompt(locale),
    getBookSummaries(),
  ]);

  return (
    <HomeFeed
      posts={result.posts}
      total={result.total}
      page={result.page}
      pageCount={result.pageCount}
      filters={{ type: filters.type, lang: filters.lang }}
      aside={<HomeSidebar prompt={prompt} books={books} locale={locale} />}
    />
  );
}
