import { Fragment } from "react";
import type { Locale } from "@/i18n/config";
import { splitBlocks, splitLines } from "@/lib/format";
import { PostPreview } from "./PostPreview";
import type { Post } from "@/lib/types";

/** Bagian Post yang dibutuhkan untuk menampilkan isi (juga dipakai pratinjau editor). */
export type PostContentData = Pick<Post, "type" | "lang" | "body" | "sourceNote">;

/**
 * Puisi: baris dan bait dipertahankan persis seperti ditulis.
 * Dipakai di kartu feed (ukuran `md`) dan halaman baca (`lg`).
 */
export function PoemText({
  body,
  lang,
  size = "md",
}: {
  body: string;
  lang: Post["lang"];
  size?: "md" | "lg";
}) {
  const sizeClass =
    size === "lg"
      ? "text-[23px] leading-[1.85] [&>p]:mb-8"
      : "text-xl leading-[1.75] [&>p]:mb-5";

  return (
    <div lang={lang} className={`font-serif ${sizeClass}`}>
      {splitBlocks(body).map((stanza, i) => {
        const lines = splitLines(stanza);
        return (
          <p key={i} className="last:mb-0">
            {lines.map((line, j) => (
              <Fragment key={j}>
                {line}
                {j < lines.length - 1 && <br />}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

/** Isi tulisan ukuran baca penuh: halaman baca dan pratinjau editor. */
export function PostContent({ post }: { post: PostContentData }) {
  if (post.type === "poem") {
    return <PoemText body={post.body} lang={post.lang} size="lg" />;
  }

  if (post.type === "quote") {
    return (
      <figure lang={post.lang}>
        <blockquote className="font-serif text-[30px] leading-[1.4] tracking-tight sm:text-[36px]">
          {post.body}
        </blockquote>
        {post.sourceNote && (
          <figcaption className="mt-4 text-sm text-muted">
            {post.sourceNote}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <div lang={post.lang} className="font-serif text-[21px] leading-[1.85]">
      {splitBlocks(post.body).map((paragraph, i) => (
        <p key={i} className="mb-6 last:mb-0">
          {paragraph}
        </p>
      ))}
    </div>
  );
}

/** Isi kartu feed: cuplikan maksimal 5 baris, tinggi mengikuti isi (lihat PostPreview). */
export function PostBody({
  post,
  href,
  locale,
}: {
  post: Post;
  href: string;
  locale: Locale;
}) {
  return <PostPreview post={post} href={href} locale={locale} />;
}
