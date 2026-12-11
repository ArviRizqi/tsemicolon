"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { splitBlocks } from "@/lib/format";
import type { Post } from "@/lib/types";

/** Jumlah baris maksimal isi kartu (baris kosong antar bait ikut dihitung). */
const MAX_LINES = 5;
/** Batas teks yang dikirim ke klien; sisanya toh tidak terlihat di kartu. */
const MAX_CHARS = 700;

/**
 * Cuplikan kartu: maksimal 5 baris TERLIHAT (termasuk baris yang terbungkus di
 * layar sempit), tinggi mengikuti isi (dibatasi 5 baris). Bila terpotong, tampil "…" dan
 * tautan "Baca selengkapnya". Terpotong atau tidaknya diukur dari DOM, bukan
 * ditebak dari jumlah karakter.
 */
export function PostPreview({
  post,
  href,
  locale,
}: {
  post: Pick<Post, "type" | "lang" | "body" | "sourceNote">;
  href: string;
  locale: Locale;
}) {
  const blocks = splitBlocks(post.body);
  const full = blocks.join("\n\n");
  const text = full.length > MAX_CHARS ? full.slice(0, MAX_CHARS) : full;

  // Tebakan awal dari isi agar tidak berkedip; diganti ukuran nyata setelah dirender.
  const [truncated, setTruncated] = useState(
    full.length > MAX_CHARS || text.split("\n").length > MAX_LINES,
  );
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setTruncated(el.scrollHeight > el.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text]);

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
        className="line-clamp-5 max-h-[8.75em] whitespace-pre-line font-serif text-xl leading-[1.75]"
      >
        {text}
      </p>
      {(truncated || source) && (
        <div className="mt-3 flex items-center justify-between gap-4">
          {truncated ? (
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
