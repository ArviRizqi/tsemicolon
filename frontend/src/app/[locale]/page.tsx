import { Cover } from "@/components/feed/Cover";
import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeFeed } from "@/components/feed/HomeFeed";
import { HomeSidebar } from "@/components/feed/HomeSidebar";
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
  return (
    <>

      {/* Bagian di bawah memakai database dan searchParams, jadi dirender saat diminta. */}
      <Suspense fallback={<Cover leaves={[]} />}>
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
    <>
    <Cover key={result.posts.map(post => post.id).join(":")} leaves={result.posts.map(post => ({
      slug: post.slug,
      lang: post.lang,
      by: post.type === "quote" && post.sourceNote && !["Karya sendiri", "Original work"].includes(post.sourceNote)
        ? post.sourceNote : post.author.displayName,
      line: (post.excerpt || post.body).trim().slice(0, 320),
    }))} />
    <HomeFeed
      posts={result.posts}
      total={result.total}
      page={result.page}
      pageCount={result.pageCount}
      filters={{ type: filters.type, lang: filters.lang }}
      aside={<HomeSidebar prompt={prompt} books={books} locale={locale} />}
    />
    </>
  );
}
