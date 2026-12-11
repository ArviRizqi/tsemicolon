"use client";

import { useState } from "react";
import { ShareIcon } from "@/components/ui/Icon";
import { useCopy } from "@/i18n/LocaleProvider";

/**
 * Membagikan lewat lembar bagikan bawaan perangkat bila ada; bila tidak,
 * menyalin tautan ke clipboard dan mengumumkannya lewat role="status".
 */
export function ShareButton({ title }: { title: string }) {
  const copy = useCopy();
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      /* dibatalkan pengguna atau clipboard diblokir: tidak ada yang perlu dilakukan */
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={share}
        className="inline-flex min-h-12 items-center gap-2 text-sm text-ink transition-colors hover:text-muted"
      >
        <ShareIcon width={22} height={22} />
        <span>{copy.actions.share}</span>
      </button>
      <span role="status" className="text-[13px] text-muted">
        {copied ? copy.actions.shareCopied : ""}
      </span>
    </>
  );
}
