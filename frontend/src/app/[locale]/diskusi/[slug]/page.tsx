import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { BookCover } from "@/components/discussions/BookCover";
import { BookTopics } from "@/components/discussions/BookTopics";
import { ChevronLeftIcon } from "@/components/ui/Icon";
import { localizedHref } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { languageAlternates } from "@/i18n/metadata";
import { getLocale } from "@/i18n/server";
import { getBook, getReplyCounts, getThreadsForBook } from "@/lib/data";

export async function generateMetadata(
  props: PageProps<"/[locale]/diskusi/[slug]">,
): Promise<Metadata> {
  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const { slug } = await props.params;
  const book = await getBook(slug);
  if (!book) return { title: copy.discussions.bookNotFoundTitle, robots: { index: false } };
  return {
    title: `${book.title} · ${copy.discussions.title}`,
    description: book.blurb[locale],
    alternates: languageAlternates(locale, `/diskusi/${book.slug}`),
  };
}

export default function BookPage(props: PageProps<"/[locale]/diskusi/[slug]">) {
  return (
    <Suspense fallback={<div className="ink-loading" aria-busy="true" />}>
      <BookContent params={props.params} />
    </Suspense>
  );
}

async function BookContent({ params }: { params: PageProps<"/[locale]/diskusi/[slug]">["params"] }) {
  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const { slug } = await params;
  const [book, threads, replyCounts] = await Promise.all([
    getBook(slug),
    getThreadsForBook(slug),
    getReplyCounts(slug),
  ]);
  if (!book) notFound();

  return (
    <div className="club-page">
      <Link
        href={localizedHref(locale, "/diskusi")}
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <ChevronLeftIcon width={18} height={18} />
        {copy.discussions.allBooks}
      </Link>

      <header className="book-item club-head">
        <BookCover title={book.title} author={book.author} />
        <div className="min-w-0">
          <small>{copy.discussions.topics(threads.length)} · {copy.discussions.replies(Object.values(replyCounts).reduce((sum, count) => sum + count, 0))}</small>
          <h1 className="font-serif text-[36px] font-medium leading-[1.15] tracking-tight">
            {book.title}
          </h1>
          <p className="mt-1 text-sm text-muted">{book.author}</p>
          <p className="mt-4 text-[17px] leading-relaxed">{book.blurb[locale]}</p>
        </div>
      </header>

      <BookTopics bookSlug={book.slug} threads={threads} replyCounts={replyCounts} />
    </div>
  );
}
