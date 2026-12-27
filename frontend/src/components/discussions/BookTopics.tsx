"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { createThreadAction } from "@/actions/content";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextField, FieldShell, describedBy, inputClass } from "@/components/ui/TextField";
import { localizedHref } from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { contentErrorText } from "@/lib/error-message";
import { formatDateShort } from "@/lib/format";
import { topicBodyMaxLength, topicTitleMaxLength } from "@/lib/limits";
import { useSession, useViewerReady } from "@/lib/stores";
import type { Thread } from "@/lib/types";

type Errors = { title?: string; body?: string };

/**
 * Daftar topik satu buku, ditambah formulir untuk memulai topik baru.
 * `threads` dan `replyCounts` datang dari server dan disegarkan server setelah
 * topik baru dibuat.
 */
export function BookTopics({
  bookSlug,
  threads,
  replyCounts,
}: {
  bookSlug: string;
  threads: Thread[];
  replyCounts: Record<string, number>;
}) {
  const copy = useCopy();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const ready = useViewerReady();
  const session = useSession();
  const [pending, startTransition] = useTransition();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | undefined>();

  const [popular, setPopular] = useState(false);
  const repliesFor = (id: string) => replyCounts[id] ?? 0;

  const ordered = popular ? [...threads].sort((a,b) => repliesFor(b.id) - repliesFor(a.id)) : threads;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;

    const next: Errors = {};
    if (!title.trim()) next.title = copy.discussions.errors.titleRequired;
    if (body.trim().length < 5) next.body = copy.discussions.errors.bodyRequired;
    setErrors(next);
    if (next.title || next.body) return;

    setServerError(undefined);
    startTransition(async () => {
      const result = await createThreadAction({ bookSlug, lang: locale, title, body });
      if (!result.ok) {
        setServerError(contentErrorText(copy, result.code));
        return;
      }
      router.push(localizedHref(locale, `/diskusi/${bookSlug}/${result.id}`));
    });
  }

  const errorList = [...Object.values(errors).filter(Boolean), ...(serverError ? [serverError] : [])];

  return (
    <>
      <section aria-labelledby="topik" className="mt-14">
        <div className="club-tools">
        <h2 id="topik" className="font-serif text-[28px] font-medium">
          {copy.discussions.topicsTitle}
        </h2>

        {threads.length > 1 && <button className="folio-toggle" aria-pressed={popular} onClick={() => setPopular(!popular)}>
          {locale === "id" ? "Balasan terbanyak" : "Most replies"} ↓
        </button>}
        <a className="folio-toggle" href={"#mulai-" + bookSlug}>+ {copy.discussions.startTitle}</a>
        </div>
        {threads.length === 0 ? (
          <p className="mt-6 text-muted">{copy.discussions.noTopics}</p>
        ) : (
          <ul className="topic-index">
            {ordered.map((thread) => (
              <li key={thread.id} className="border-b border-line py-6">
                <h3 lang={thread.lang} className="font-serif text-[24px] leading-[1.25]">
                  <Link
                    href={localizedHref(locale, `/diskusi/${bookSlug}/${thread.id}`)}
                    className="hover:underline"
                  >
                    {thread.title}
                  </Link>
                </h3>
                <p lang={thread.lang} className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-muted">
                  {thread.body}
                </p>
                <p className="mt-3 text-[13px] text-muted">
                  {copy.discussions.by(thread.authorName)} ·{" "}
                  <time dateTime={thread.createdAt}>
                    {formatDateShort(thread.createdAt, locale)}
                  </time>{" "}
                  <span>{copy.discussions.replies(repliesFor(thread.id))} ↗</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby={"mulai-" + bookSlug} className="new-topic">
        <h2 id={"mulai-" + bookSlug} className="font-serif text-[28px] font-medium">
          {copy.discussions.startTitle}
        </h2>

        {ready && !session && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-sm bg-soft px-6 py-5">
            <p className="text-[15px]">{copy.discussions.loginPrompt}</p>
            <ButtonLink
              href={`${localizedHref(locale, "/masuk")}?next=${encodeURIComponent(pathname)}`}
            >
              {copy.auth.login}
            </ButtonLink>
          </div>
        )}

        {ready && session && (
          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
            {errorList.length > 0 && (
              <div role="alert" className="rounded-lg border border-ink p-4 text-sm">
                <ul className="list-disc pl-5">
                  {errorList.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              </div>
            )}
            <TextField
              id="topic-title"
              label={copy.discussions.topicTitleLabel}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={topicTitleMaxLength}
              error={errors.title}
            />
            <FieldShell
              id="topic-body"
              label={copy.discussions.topicBodyLabel}
              error={errors.body}
            >
              <textarea
                id="topic-body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={topicBodyMaxLength}
                rows={5}
                aria-invalid={errors.body ? true : undefined}
                aria-describedby={describedBy("topic-body", undefined, errors.body)}
                className={`${inputClass} min-h-32 resize-y py-3 leading-relaxed`}
              />
            </FieldShell>
            <Button type="submit" disabled={pending}>
              {copy.discussions.submitTopic}
            </Button>
          </form>
        )}
      </section>
    </>
  );
}
