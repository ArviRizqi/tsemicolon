"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { toggleEchoAction, toggleSaveAction } from "@/actions/interactions";
import { BookmarkIcon, CommentIcon, EchoIcon } from "@/components/ui/Icon";
import { localizedHref } from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { applyFlag, useInteractions, useSession, useViewerReady } from "@/lib/stores";
import { ShareButton } from "./ShareButton";

interface PostActionsProps {
  postId: string;
  /** Tautan ke halaman tulisan, sudah berawalan bahasa (tujuan tanggapan dan kembali setelah masuk). */
  href: string;
  echoCount: number;
  commentCount: number;
  /** "feed": ringkas di kartu. "reader": penuh di halaman baca, dengan Bagikan. */
  variant?: "feed" | "reader";
  shareTitle?: string;
}

/**
 * Gema (menyebarkan ke orang lain) dan Simpan (koleksi pribadi) sengaja dua
 * aksi terpisah, bukan "like". Keduanya perlu akun; pengunjung yang belum
 * masuk diarahkan ke halaman masuk lalu kembali ke tulisan ini.
 */
export function PostActions({
  postId,
  href,
  echoCount,
  commentCount,
  variant = "feed",
  shareTitle = "",
}: PostActionsProps) {
  const router = useRouter();
  const locale = useLocale();
  const copy = useCopy();
  const session = useSession();
  const ready = useViewerReady();
  const { echoed, saved } = useInteractions();

  const [, startTransition] = useTransition();
  // Tampilan optimistis selama aksi berjalan; setelah selesai kembali ke nilai
  // sah dari server (jumlah Gema datang dari halaman yang disegarkan server).
  const [isEchoed, setEchoed] = useOptimistic(echoed.includes(postId));
  const [isSaved, setSaved] = useOptimistic(saved.includes(postId));
  const [shownCount, setCount] = useOptimistic(echoCount);

  function toggleEcho() {
    startTransition(async () => {
      const next = !isEchoed;
      setEchoed(next);
      setCount((count) => Math.max(0, count + (next ? 1 : -1)));
      const result = await toggleEchoAction(postId);
      if (result.ok) applyFlag("echoed", postId, result.active);
    });
  }

  function toggleSave() {
    startTransition(async () => {
      setSaved(!isSaved);
      const result = await toggleSaveAction(postId);
      if (result.ok) applyFlag("saved", postId, result.active);
    });
  }
  const reader = variant === "reader";

  function requireLogin(action: () => void) {
    // Status login belum tiba dari server: jangan salah mengira pengunjung belum masuk.
    if (!ready) return;
    if (!session) {
      router.push(`${localizedHref(locale, "/masuk")}?next=${encodeURIComponent(href)}`);
      return;
    }
    action();
  }

  const actionClass = (active: boolean) =>
    `inline-flex ${reader ? "min-h-12" : "min-h-11"} items-center gap-2 text-sm transition-colors hover:text-ink ${
      active || reader ? "text-ink" : "text-muted"
    }`;
  const iconSize = reader ? 22 : 20;

  return (
    <div
      className={
        reader
          ? "mt-8 flex flex-wrap items-center gap-x-6 border-y border-line py-2"
          : "mt-5 flex flex-wrap items-center gap-x-5"
      }
    >
      <button
        type="button"
        aria-pressed={isEchoed}
        onClick={() => requireLogin(toggleEcho)}
        className={actionClass(isEchoed)}
      >
        <EchoIcon filled={isEchoed} width={iconSize} height={iconSize} />
        <span>
          {copy.actions.echo} {shownCount}
        </span>
      </button>

      <button
        type="button"
        aria-pressed={isSaved}
        onClick={() => requireLogin(toggleSave)}
        className={actionClass(isSaved)}
      >
        <BookmarkIcon filled={isSaved} width={iconSize} height={iconSize} />
        <span>{copy.actions.save}</span>
      </button>

      {reader ? (
        <ShareButton title={shareTitle} />
      ) : (
        <Link href={href} className={actionClass(false)}>
          <CommentIcon width={iconSize} height={iconSize} />
          <span>{copy.actions.comments(commentCount)}</span>
        </Link>
      )}
    </div>
  );
}
