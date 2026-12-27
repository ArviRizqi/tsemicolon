import type { Metadata } from "next";
import { BookShelf } from "@/components/discussions/BookShelf";
import { connection } from "next/server";
import { Suspense } from "react";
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
  const books = await getBookSummaries();

  return <BookShelf books={books} />;
}
