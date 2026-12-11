"use client";

import { useMemo, useState } from "react";
import { PostCard } from "@/components/post/PostCard";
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
    <div className="mx-auto max-w-reading px-6 pb-24 pt-12">
      <h1 className="font-serif text-[40px] font-medium leading-tight tracking-tight">
        {copy.collection.title}
      </h1>
      <p className="mt-3 text-[17px] leading-relaxed text-muted">{copy.collection.intro}</p>

      <div
        role="group"
        aria-label={copy.collection.tabsLabel}
        className="mt-10 flex gap-7 border-b border-line"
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
            {item.label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="py-16">
          <p className="max-w-[480px] text-muted">
            {tab === "saved" ? copy.collection.emptySaved : copy.collection.emptyMine}
          </p>
          {tab === "mine" && (
            <ButtonLink href={localizedHref(locale, "/tulis")} variant="outline" className="mt-6">
              {copy.collection.writeCta}
            </ButtonLink>
          )}
        </div>
      ) : (
        visible.map((post) => <PostCard key={post.id} post={post} locale={locale} />)
      )}
    </div>
  );
}
