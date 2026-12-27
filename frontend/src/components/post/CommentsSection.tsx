"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { addCommentAction } from "@/actions/content";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FieldShell, describedBy, inputClass } from "@/components/ui/TextField";
import { localizedHref } from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { formatDateShort } from "@/lib/format";
import { commentMaxLength } from "@/lib/limits";
import { contentErrorText } from "@/lib/error-message";
import { useSession, useViewerReady } from "@/lib/stores";
import type { Comment } from "@/lib/types";

/**
 * Diskusi di bawah tulisan, atau balasan di bawah topik buku. `targetId`
 * adalah id tulisan, atau "thread:<id>" untuk topik. `seed` adalah tanggapan
 * dari server; setelah mengirim, server menyegarkan halaman sehingga daftar
 * ikut diperbarui. Membaca terbuka untuk semua, menulis perlu akun.
 */
export function CommentsSection({
  targetId,
  seed,
  variant = "post",
}: {
  targetId: string;
  seed: Comment[];
  variant?: "post" | "thread";
}) {
  const copy = useCopy();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const ready = useViewerReady();
  const session = useSession();
  const [pending, startTransition] = useTransition();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | undefined>();

  const thread = variant === "thread";
  const headingId = `comments-${targetId.replace(/[^a-z0-9]/gi, "-")}`;

  const [newest, setNewest] = useState(false);
  const all = newest ? [...seed].sort((a,b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)) : seed;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;

    const body = text.trim();
    if (body.length < 2) {
      setError(copy.comments.placeholder);
      return;
    }

    startTransition(async () => {
      const result = await addCommentAction({ targetId, body });
      if (!result.ok) {
        setError(contentErrorText(copy, result.code));
        return;
      }
      // Backend menyegarkan cache lewat webhook; muat ulang data halaman agar komentar baru tampil.
      router.refresh();
      setText("");
      setError(undefined);
    });
  }

  function reply(name: string) {
    setText((current) => (current ? current : `@${name} `));
    textareaRef.current?.focus();
  }

  return (
    <section aria-labelledby={headingId} className="conversation">
      <div className="club-tools">
      <h2 id={headingId} className="font-serif text-[28px] font-medium">
        {thread ? copy.comments.threadTitle : copy.comments.title}
        <span> · {seed.length}</span>
      </h2>
      {seed.length > 1 && <button className="folio-toggle" aria-pressed={newest} onClick={() => setNewest(!newest)}>
        {locale === "id" ? "Terbaru dahulu" : "Newest first"} ↓
      </button>}
      </div>

      {ready && !session && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-sm bg-soft px-6 py-5">
          <p className="text-[15px]">
            {thread ? copy.comments.threadLoginPrompt : copy.comments.loginPrompt}
          </p>
          <ButtonLink
            href={`${localizedHref(locale, "/masuk")}?next=${encodeURIComponent(pathname)}`}
          >
            {copy.auth.login}
          </ButtonLink>
        </div>
      )}

      {ready && session && (
        <form onSubmit={onSubmit} noValidate className="mt-6">
          <FieldShell
            id="comment"
            label={copy.comments.label}
            error={error}
            meta={
              <span className="text-[13px] text-muted">
                {copy.comments.counter(text.length)}
              </span>
            }
          >
            <textarea
              id="comment"
              ref={textareaRef}
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={commentMaxLength}
              rows={3}
              placeholder={copy.comments.placeholder}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy("comment", undefined, error)}
              className={`${inputClass} min-h-24 resize-y py-3 leading-relaxed`}
            />
          </FieldShell>
          <Button type="submit" className="mt-3" disabled={pending}>
            {copy.comments.submit}
          </Button>
        </form>
      )}

      {all.length === 0 ? (
        <p className="mt-8 text-muted">{copy.comments.empty}</p>
      ) : (
        <ul className="mt-4">
          {all.map((comment) => (
            <li key={comment.id} className="border-b border-line py-6">
              <div className="flex items-center gap-3 text-sm">
                <Avatar name={comment.authorName} />
                <Link
                  href={localizedHref(locale, `/penulis/${comment.authorUsername}`)}
                  className="font-medium hover:underline"
                >
                  {comment.authorName}
                </Link>
                <time dateTime={comment.createdAt} className="text-muted">
                  {formatDateShort(comment.createdAt, locale)}
                </time>
              </div>
              <p className="mt-3 whitespace-pre-line text-base leading-[1.65]">
                {comment.body}
              </p>
              {ready && session && (
                <button
                  type="button"
                  onClick={() => reply(comment.authorName)}
                  className="mt-1 min-h-11 text-sm text-muted hover:text-ink"
                >
                  {copy.comments.reply}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
