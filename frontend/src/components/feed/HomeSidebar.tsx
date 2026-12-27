import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { localizedHref, type Locale } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import type { BookSummary, WeeklyPrompt } from "@/lib/types";

export function HomeSidebar({
  prompt,
  books,
  locale,
}: {
  prompt: WeeklyPrompt;
  books: BookSummary[];
  locale: Locale;
}) {
  const copy = getCopy(locale);

  return (
    <aside
      aria-label={copy.sidebar.label}
      className="min-w-0 max-w-[320px] flex-[1_1_280px] pt-8"
    >
      <section className="prompt-card">
        <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
          <span aria-hidden="true">✳ </span>{copy.sidebar.promptTitle}
        </h2>
        <p className="mb-5 mt-4 font-serif text-[22px] leading-[1.4]">
          {prompt.text}
        </p>
        <ButtonLink href={localizedHref(locale, "/tulis")} variant="outline">
          {copy.sidebar.promptCta}
        </ButtonLink>
      </section>

      <section className="mt-8">
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            {copy.sidebar.discussionsTitle}
          </h2>
          <Link
            href={localizedHref(locale, "/diskusi")}
            className="text-[13px] hover:underline"
          >
            {copy.sidebar.discussionsAll}
          </Link>
        </div>
        <ul>
          {books.map((book, index) => (
            <li key={book.id} className="book-row border-b border-line py-4">
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <Link
                href={localizedHref(locale, `/diskusi/${book.slug}`)}
                className="font-serif text-[19px] leading-[1.3] hover:underline"
              >
                {book.title}
              </Link>
              <p className="mt-1 text-[13px] text-muted">
                {book.author} · {copy.sidebar.replies(book.replyCount)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
