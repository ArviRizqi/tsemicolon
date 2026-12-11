import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ExploreView } from "@/components/explore/ExploreView";
import { getCopy } from "@/i18n/get-copy";
import { languageAlternates } from "@/i18n/metadata";
import { getLocale } from "@/i18n/server";
import { getPopularTags, queryPosts } from "@/lib/data";
import { parseFilters } from "@/lib/filters";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = getCopy(locale);
  return {
    title: copy.explore.title,
    description: copy.explore.intro,
    alternates: languageAlternates(locale, "/jelajahi"),
  };
}

export default function ExplorePage(props: PageProps<"/[locale]/jelajahi">) {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[60vh] max-w-reading px-6" aria-hidden="true" />}>
      <Results searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Results({
  searchParams,
}: {
  searchParams: PageProps<"/[locale]/jelajahi">["searchParams"];
}) {
  await connection();
  const filters = parseFilters(await searchParams);
  const [result, popularTags] = await Promise.all([
    queryPosts({
      q: filters.q || undefined,
      type: filters.type === "all" ? undefined : filters.type,
      lang: filters.lang === "all" ? undefined : filters.lang,
      tag: filters.tag || undefined,
      sort: filters.sort,
      page: filters.page,
    }),
    getPopularTags(),
  ]);

  return (
    <ExploreView
      posts={result.posts}
      total={result.total}
      page={result.page}
      pageCount={result.pageCount}
      popularTags={popularTags}
      filters={filters}
    />
  );
}
