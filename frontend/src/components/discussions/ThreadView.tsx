import { ReadingDesk } from "@/components/post/ReadingDesk";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { ChevronLeftIcon } from "@/components/ui/Icon";
import { localizedHref, type Locale } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { formatDate, splitBlocks } from "@/lib/format";
import type { Thread } from "@/lib/types";

/** Isi satu topik diskusi (tanpa balasan). Dipakai server dan klien. */
export function ThreadView({
  thread,
  book,
  locale,
}: {
  thread: Thread;
  book: { slug: string; title: string };
  locale: Locale;
}) {
  const copy = getCopy(locale);

  return (
    <article className="chapter">
      <Link
        href={localizedHref(locale, `/diskusi/${book.slug}`)}
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <ChevronLeftIcon width={18} height={18} />
        {copy.discussions.backToBook(book.title)}
      </Link>

      <header className="chapter-head">
      <small>{locale === "id" ? "Percakapan" : "Conversation"} · {book.title}</small>
      <h1
        lang={thread.lang}
        className="mt-8 font-serif text-[36px] font-medium leading-[1.15] tracking-tight sm:text-[44px]"
      >
        {thread.title}
      </h1>

      <div className="mt-6 flex items-center gap-3 text-sm">
        <Avatar name={thread.authorName} size="md" />
        <div>
          <Link
            href={localizedHref(locale, `/penulis/${thread.authorUsername}`)}
            className="font-medium hover:underline"
          >
            {thread.authorName}
          </Link>
          <p className="mt-0.5 text-muted">
            <time dateTime={thread.createdAt}>{formatDate(thread.createdAt, locale)}</time>
          </p>
        </div>
      </div>

      </header>
      <ReadingDesk target={"responses-thread-" + thread.id}>
      <div lang={thread.lang} className="mt-10 font-serif text-[21px] leading-[1.75]">
        {splitBlocks(thread.body).map((paragraph, i) => (
          <p key={i} className="mb-5 last:mb-0">
            {paragraph}
          </p>
        ))}
      </div>
      </ReadingDesk>
    </article>
  );
}
