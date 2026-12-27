import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { PostCard } from "@/components/post/PostCard";
import { PostContent } from "@/components/post/PostBody";
import { localizedHref, type Locale } from "@/i18n/config";
import type { Post } from "@/lib/types";

export function ReadingCard({ post, locale }: { post: Post; locale: Locale }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = locale === "id";
  const name = post.title || post.author.displayName;
  const subject = [post.title, ...post.tags, post.body].join(" ").toLowerCase();
  const automatic = /hujan|rain|gerimis/.test(subject) ? "rain"
    : /stasiun|station|kereta|train/.test(subject) ? "train"
    : /quiet|room|kamar|jendela|rumah/.test(subject) ? "room"
    : post.type === "quote" ? "birds" : post.type === "prose" ? "train" : "room";
  const art = !post.cover || post.cover === "auto" ? automatic : post.cover;
  const custom = art.startsWith("https://");
  function peek() {
    dialog.current?.showModal();
    dialog.current?.scrollTo(0,0);
  }
  return (
    <div className="reading-card" data-genre={post.type}>
      {art !== "none" && <button className="print" data-art={custom ? "custom" : art} onClick={peek} aria-haspopup="dialog"
        aria-label={(id ? "Buka karya: " : "Open work: ") + name}>
        {custom ? <Image unoptimized src={art} alt="" fill className="object-cover"/> : <span className="plate">
          <Image src="/antologi.png" alt="" width={1254} height={1254} sizes="(max-width: 760px) 190vw, 1000px"/>
        </span>}
        <span className="print-caption">{id ? "Buka karya" : "Read piece"} ↗</span>
      </button>}
      <div className="card-copy">
      <PostCard post={post} locale={locale} />
      <button className="peek" aria-haspopup="dialog" aria-label={(id ? "Baca cepat: " : "Quick read: ") + name}
        onClick={peek}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6"/>
        </svg>
        {id ? "Baca cepat" : "Quick read"}
      </button>
      </div>
      <dialog ref={dialog} aria-label={name} onKeyDown={event => {
        if (event.key === "Escape") event.currentTarget.close();
      }} onClick={event => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}>
        <div className="reading-sheet">
          <div className="sheet-bar">
            <span>{post.author.displayName}</span>
            <button onClick={() => dialog.current?.close()} aria-label={id ? "Tutup" : "Close"}>×</button>
          </div>
          {post.title && <h2 lang={post.lang}>{post.title}</h2>}
          <PostContent post={post}/>
          <Link href={localizedHref(locale, "/tulisan/" + post.slug)}>
            {id ? "Buka halaman karya" : "Open full page"} ↗
          </Link>
        </div>
      </dialog>
    </div>
  );
}
