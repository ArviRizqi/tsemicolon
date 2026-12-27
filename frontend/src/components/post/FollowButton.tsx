"use client";
import Link from "next/link";


import { usePathname, useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { toggleFollowAction } from "@/actions/interactions";
import { Button } from "@/components/ui/Button";
import { localizedHref } from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { applyFlag, useFollows, useSession, useViewerReady } from "@/lib/stores";

/** Ikuti penulis. Belum masuk: diarahkan ke halaman masuk lalu kembali ke sini. */
export function FollowButton({ username }: { username: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const copy = useCopy();
  const ready = useViewerReady();
  const session = useSession();
  const follows = useFollows();

  const [, startTransition] = useTransition();
  const [following, setFollowing] = useOptimistic(follows.includes(username));

  // Tidak perlu mengikuti diri sendiri.
  if (ready && session?.username === username) {
    if (!pathname.includes("/tulisan/")) return null;
    return <Link className="rounded-full border border-line px-4 py-2 text-sm" href={localizedHref(locale, "/tulis") + "?edit=" + pathname.split("/").pop()}>
      {locale === "id" ? "Sunting" : "Edit"}
    </Link>;
  }


  function onClick() {
    if (!ready) return;
    if (!session) {
      router.push(`${localizedHref(locale, "/masuk")}?next=${encodeURIComponent(pathname)}`);
      return;
    }
    startTransition(async () => {
      setFollowing(!following);
      const result = await toggleFollowAction(username);
      if (result.ok) applyFlag("following", username, result.active);
    });
  }

  return (
    <Button
      variant={following ? "primary" : "outline"}
      aria-pressed={following}
      onClick={onClick}
    >
      {following ? copy.reader.following : copy.reader.follow}
    </Button>
  );
}
