import { coverArt } from "@/lib/cover-art";
import { ReadingDesk } from "@/components/post/ReadingDesk";
import Image from "next/image";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { ChevronLeftIcon } from "@/components/ui/Icon";
import { localizedHref, type Locale } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { formatDate } from "@/lib/format";
import type { Post } from "@/lib/types";
import { FollowButton } from "./FollowButton";
import { PostActions } from "./PostActions";
import { PostContent } from "./PostBody";
import { ReportButton } from "./ReportButton";

/**
 * Isi halaman baca satu tulisan (tanpa tanggapan). Dipakai server dan klien.
 * `locale` adalah bahasa antarmuka; bahasa isi ada di post.lang.
 */
export function PostReader({ post, locale }: { post: Post; locale: Locale }) {
  const copy = getCopy(locale);
  const art = coverArt(post);
  const href = localizedHref(locale, `/tulisan/${post.slug}`);

  return (
    <article className="chapter">
      <Link
        href={localizedHref(locale, "/")}
        className="inline-flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <ChevronLeftIcon width={18} height={18} />
        {copy.reader.back}
      </Link>

      <header className="chapter-head">
      <small>
        {copy.types[post.type]} · {copy.languages[post.lang]} · {Math.ceil(post.body.trim().split(/\s+/).length / 200)} {locale === "id" ? "menit baca" : "min read"}
      </small>

      {post.title && (
        <h1
          lang={post.lang}
          className="mt-4 wrap-anywhere font-serif text-[38px] font-medium leading-[1.12] tracking-tight sm:text-[52px]"
        >
          {post.title}
        </h1>
      )}

      <div
        className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-3 ${
          post.title ? "mt-8" : "mt-6"
        }`}
      >
        <div className="flex items-center gap-3 text-sm">
          <Avatar name={post.author.displayName} size="md" />
          <div>
            <Link
              href={localizedHref(locale, `/penulis/${post.author.username}`)}
              className="font-medium hover:underline"
            >
              {post.author.displayName}
            </Link>
            <p className="mt-0.5 text-muted">
              <time dateTime={post.publishedAt}>
                {formatDate(post.publishedAt, locale)}
              </time>
            </p>
          </div>
        </div>
        <FollowButton username={post.author.username} />
      </div>

      </header>
      {art !== "none" && !art.startsWith("https://") && (
        <div className="chapter-print" data-scene={art} aria-hidden="true" />
      )}
      {post.cover?.startsWith("https://") && (
        <Image unoptimized src={post.cover} alt="" width={1200} height={800} className="mt-8 h-auto max-h-[65vh] w-full rounded-xl object-contain"/>
      )}
      <ReadingDesk target={"responses-post-" + post.id}>
        <PostContent post={post} />
      </ReadingDesk>

      {post.tags.length > 0 && (
        <ul aria-label={copy.reader.tagsLabel} className="mt-14 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`${localizedHref(locale, "/jelajahi")}?tag=${encodeURIComponent(tag)}`}
                className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm hover:border-ink"
              >
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <PostActions
        variant="reader"
        postId={post.id}
        href={href}
        echoCount={post.echoCount}
        commentCount={post.commentCount}
        shareTitle={post.title ?? post.body.slice(0, 60)}
      />

      <ReportButton postId={post.id} />
    </article>
  );
}
