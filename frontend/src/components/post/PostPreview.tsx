"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { Verse, previewText } from "./Verse";
import type { Post } from "@/lib/types";

export function PostPreview({
  post,
  href,
  locale,
}: {
  post: Pick<Post, "type" | "lang" | "body" | "sourceNote" | "excerpt">;
  href?: string;
  locale: Locale;
}) {
  const text = previewText(post.body, post.type, post.excerpt);
  const clamp = post.type === "prose" && !post.excerpt;
  const [overflow, setOverflow] = useState(false);
  const truncated = text !== post.body || (clamp && overflow);
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setOverflow(el.scrollHeight > el.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, clamp]);

  // Sumber hanya ditampilkan bila penulis asli disebut; "Karya sendiri" tidak perlu.
  const own = [getCopy("id").editor.sourceOwn, getCopy("en").editor.sourceOwn].map((v) => v.toLowerCase());
  const source =
    post.type === "quote" && post.sourceNote && !own.includes(post.sourceNote.trim().toLowerCase())
      ? post.sourceNote
      : null;

  return (
    <div lang={post.lang}>
      <p
        ref={ref}
        className={`whitespace-pre-wrap wrap-anywhere font-serif text-xl leading-[1.75] ${clamp ? "line-clamp-5" : ""}`}
      >
        <Verse text={text} />
      </p>
      {(truncated || source) && (
        <div className="mt-3 flex items-center justify-between gap-4">
          {truncated && href ? (
            <Link
              href={href}
              lang={locale}
              className="shrink-0 text-sm font-medium underline underline-offset-4"
            >
              {getCopy(locale).feed.readMore}
            </Link>
          ) : (
            <span />
          )}
          {source && <span className="truncate text-xs text-muted">{source}</span>}
        </div>
      )}
    </div>
  );
}
