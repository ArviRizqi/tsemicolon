import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { BookCover } from "@/components/discussions/BookCover";
import { localizedHref } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { languageAlternates } from "@/i18n/metadata";
import { getLocale } from "@/i18n/server";
import { getBookSummaries } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const copy = getCopy(locale);
  return {
    title: copy.discussions.title,
    description: copy.discussions.intro,
    alternates: languageAlternates(locale, "/diskusi"),
  };
}

export default function DiscussionsPage() {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[60vh] max-w-page px-6" aria-hidden="true" />}>
      <Books />
    </Suspense>
  );
}

async function Books() {
  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const books = await getBookSummaries();

  return (
    <div className="mx-auto max-w-page px-6 pb-24 pt-12">
      <h1 className="font-serif text-[40px] font-medium leading-tight tracking-tight">
        {copy.discussions.title}
      </h1>
      <p className="mt-3 max-w-[560px] text-[17px] leading-relaxed text-muted">
        {copy.discussions.intro}
      </p>

      <ul aria-label={copy.discussions.booksLabel} className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
        {books.map((book) => (
          <li key={book.id} className="flex gap-6 border-t border-line pt-8">
            <BookCover title={book.title} author={book.author} />
            <div className="min-w-0">
              <h2 className="font-serif text-[26px] font-medium leading-tight">
                <Link
                  href={localizedHref(locale, `/diskusi/${book.slug}`)}
                  className="hover:underline"
                >
                  {book.title}
                </Link>
              </h2>
              <p className="mt-1 text-sm text-muted">{book.author}</p>
              <p className="mt-3 text-[15px] leading-relaxed">{book.blurb[locale]}</p>
              <p className="mt-3 text-[13px] text-muted">
                {copy.discussions.topics(book.topicCount)} ·{" "}
                {copy.discussions.replies(book.replyCount)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
