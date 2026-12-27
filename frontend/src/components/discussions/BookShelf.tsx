"use client";

import Link from "next/link";
import { useState } from "react";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { localizedHref } from "@/i18n/config";
import type { BookSummary } from "@/lib/types";
import { BookCover } from "./BookCover";

export function BookShelf({ books }: { books: BookSummary[] }) {
  const locale = useLocale();
  const copy = useCopy();
  const id = locale === "id";
  const [busyFirst, setBusyFirst] = useState(false);
  const [query, setQuery] = useState("");
  const matches = books.filter(book => (book.title + " " + book.author).toLowerCase().includes(query.trim().toLowerCase()));
  if (busyFirst) matches.sort((a,b) => b.replyCount - a.replyCount);

  return (
    <div className="folio discussions">
      <header className="folio-head">
        <small>02 / {id ? "Klub buku" : "Book club"}</small>
        <h1>{copy.discussions.title}</h1>
        <p>{copy.discussions.intro}</p>
      </header>
      <div className="folio-bar">
        <input type="search" aria-label={id ? "Cari buku" : "Find books"} placeholder={id ? "Cari judul atau penulis…" : "Find a title or author…"} value={query} onChange={e => setQuery(e.target.value)} />
        <button className="folio-toggle" aria-pressed={busyFirst} onClick={() => setBusyFirst(!busyFirst)}>
          {id ? "Balasan terbanyak" : "Most replies"} ↓
        </button>
      </div>
      {!matches.length && <p role="status">{id ? "Buku tidak ditemukan." : "No books found."}</p>}
      <ul aria-label={copy.discussions.booksLabel} className="book-shelf">
        {matches.map((book) => (
          <li key={book.id} className="book-item">
            <BookCover title={book.title} author={book.author} />
            <div className="min-w-0">
              <h2 className="font-serif text-[26px] font-medium leading-tight">
                <Link
                  href={localizedHref(locale, `/diskusi/${book.slug}`)}
                  className="hover:underline"
                >
                  {book.title} ↗
                </Link>
              </h2>
              <p className="mt-1 text-sm text-muted">{book.author}</p>
              <p className="mt-3 text-[15px] leading-relaxed">{book.blurb[locale]}</p>
              <p className="mt-3 text-[13px] text-muted">
                {copy.discussions.topics(book.topicCount)} ·{" "}
                {copy.discussions.replies(book.replyCount)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
