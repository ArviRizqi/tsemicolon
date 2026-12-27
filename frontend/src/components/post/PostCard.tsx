import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { localeCodes, localizedHref, type Locale } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { formatDateShort } from "@/lib/format";
import type { Post } from "@/lib/types";
import { PostActions } from "./PostActions";
import { PostBody } from "./PostBody";

/**
 * Kartu tulisan di feed. `locale` adalah bahasa ANTARMUKA (label, tanggal,
 * tautan); bahasa isi tulisan ada di post.lang.
 */
export function PostCard({ post, locale }: { post: Post; locale: Locale }) {
  const copy = getCopy(locale);
  const href = localizedHref(locale, `/tulisan/${post.slug}`);

  return (
    <article className="journal-entry border-b border-line py-8">
      <header className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3 text-sm">
          <Avatar name={post.author.displayName} />
          <Link
            href={localizedHref(locale, `/penulis/${post.author.username}`)}
            className="truncate font-medium hover:underline"
          >
            {post.author.displayName}
          </Link>
          <time dateTime={post.publishedAt} className="shrink-0 text-muted">
            {formatDateShort(post.publishedAt, locale)}
          </time>
        </div>
        <p className="genre-label shrink-0 text-xs font-medium uppercase tracking-[0.08em] text-muted">
          {post.type === "prose" && <span className="mr-2 normal-case">{Math.ceil(post.body.trim().split(/\s+/).length / 200)} {locale === "id" ? "menit" : "min"} ·</span>}
          {copy.types[post.type]} · {localeCodes[post.lang]}
        </p>
      </header>

      {post.title && (
        <h2
          lang={post.lang}
          className="mb-4 mt-5 wrap-anywhere font-serif text-[30px] font-medium leading-tight tracking-tight"
        >
          <Link href={href} className="hover:underline">
            {post.title}
          </Link>
        </h2>
      )}

      <div className={post.title ? undefined : "mt-6"}>
        <PostBody post={post} href={href} locale={locale} />
      </div>

      <PostActions
        postId={post.id}
        href={href}
        echoCount={post.echoCount}
        commentCount={post.commentCount}
      />
    </article>
  );
}
