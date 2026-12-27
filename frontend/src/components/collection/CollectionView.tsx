"use client";

import { useMemo, useState } from "react";
import { ReadingCard } from "@/components/feed/ReadingCard";
import "@/components/feed/journal.css";
import { ButtonLink } from "@/components/ui/Button";
import { localizedHref } from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { useInteractions, useViewerReady } from "@/lib/stores";
import type { Post } from "@/lib/types";

type Tab = "saved" | "mine";

/**
 * Koleksi pribadi: tulisan yang disimpan, dan tulisan yang kamu terbitkan.
 * Keduanya dimuat server untuk pengguna yang masuk. Tulisan yang baru
 * di-unsave langsung hilang dari tab Disimpan (mengikuti status klien).
 */
export function CollectionView({
  savedPosts: savedFromServer,
  minePosts,
}: {
  savedPosts: Post[];
  minePosts: Post[];
}) {
  const [compact, setCompact] = useState(false);
  const copy = useCopy();
  const locale = useLocale();
  const ready = useViewerReady();
  const { saved } = useInteractions();
  const [tab, setTab] = useState<Tab>("saved");

  const savedPosts = useMemo(
    () => (ready ? savedFromServer.filter((post) => saved.includes(post.id)) : savedFromServer),
    [ready, savedFromServer, saved],
  );

  const tabs: { value: Tab; label: string }[] = [
    { value: "saved", label: copy.collection.tabSaved },
    { value: "mine", label: copy.collection.tabMine },
  ];
  const visible = tab === "saved" ? savedPosts : minePosts;

  return (
    <div className="folio collection">
      <header className="folio-head">
        <small>03 / {locale === "id" ? "Rak pribadi" : "Private shelf"}</small>
      <h1 className="font-serif text-[40px] font-medium leading-tight tracking-tight">
        {copy.collection.title}
      </h1>
      <p className="mt-3 text-[17px] leading-relaxed text-muted">{copy.collection.intro}</p>
      </header>

      <div
        role="group"
        aria-label={copy.collection.tabsLabel}
        className="folio-bar"
      >
        {tabs.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={tab === item.value}
            onClick={() => setTab(item.value)}
            className={`min-h-12 border-b-2 text-[15px] ${
              tab === item.value
                ? "border-ink font-medium text-ink"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {item.label} · {item.value === "saved" ? savedPosts.length : minePosts.length}
          </button>
        ))}
        <button className="folio-toggle" type="button" onClick={() => setCompact(!compact)}>
          {compact ? (locale === "id" ? "▧ Galeri" : "▧ Gallery") : (locale === "id" ? "☷ Daftar" : "☷ List")}
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="py-16">
          <p className="max-w-[480px] text-muted">
            {tab === "saved" ? copy.collection.emptySaved : copy.collection.emptyMine}
          </p>
          {tab === "saved" && <ButtonLink className="mt-6" href={localizedHref(locale, "/jelajahi")}>{copy.explore.title} →</ButtonLink>}
          {tab === "mine" && (
            <ButtonLink href={localizedHref(locale, "/tulis")} variant="outline" className="mt-6">
              {copy.collection.writeCta}
            </ButtonLink>
          )}
        </div>
      ) : (
        <div className={compact ? "folio-list" : "magazine"}>
              <div className="issue">
                {visible.map((post) => <ReadingCard key={post.id} post={post} locale={locale} />)}
              </div>
            </div>
      )}
    </div>
  );
}
