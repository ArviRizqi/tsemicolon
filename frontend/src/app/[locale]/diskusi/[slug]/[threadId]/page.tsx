import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ThreadView } from "@/components/discussions/ThreadView";
import { CommentsSection } from "@/components/post/CommentsSection";
import { getCopy } from "@/i18n/get-copy";
import { languageAlternates } from "@/i18n/metadata";
import { getLocale } from "@/i18n/server";
import { getBook, getCommentsForPost, getThread } from "@/lib/data";

type Props = PageProps<"/[locale]/diskusi/[slug]/[threadId]">;

export async function generateMetadata(props: Props): Promise<Metadata> {
  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const { slug, threadId } = await props.params;
  const thread = await getThread(threadId);
  if (!thread || thread.bookSlug !== slug) {
    return { title: copy.discussions.topicNotFoundTitle, robots: { index: false } };
  }
  return {
    title: thread.title,
    description: thread.body.slice(0, 160),
    alternates: languageAlternates(locale, `/diskusi/${slug}/${thread.id}`),
  };
}

export default function ThreadPage(props: Props) {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[60vh] max-w-reading px-6" aria-hidden="true" />}>
      <ThreadContent params={props.params} />
    </Suspense>
  );
}

async function ThreadContent({ params }: { params: Props["params"] }) {
  await connection();
  const locale = await getLocale();
  const { slug, threadId } = await params;
  const [book, thread] = await Promise.all([getBook(slug), getThread(threadId)]);
  if (!book || !thread || thread.bookSlug !== slug) notFound();

  const replies = await getCommentsForPost(`thread:${thread.id}`);

  return (
    <div className="mx-auto max-w-reading px-6 pb-24 pt-8">
      <ThreadView thread={thread} book={{ slug: book.slug, title: book.title }} locale={locale} />
      <CommentsSection targetId={`thread:${thread.id}`} seed={replies} variant="thread" />
    </div>
  );
}
