import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import type { Locale } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";

export function ProfileHeader({
  displayName,
  username,
  bio,
  postCount,
  echoCount,
  action,
  locale,
}: {
  displayName: string;
  username: string;
  bio?: string;
  postCount: number;
  echoCount: number;
  action?: ReactNode;
  locale: Locale;
}) {
  const copy = getCopy(locale);

  return (
    <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 border-b border-line pb-10">
      <div className="flex min-w-0 items-start gap-5">
        <Avatar name={displayName} size="lg" />
        <div className="min-w-0">
          <h1 className="font-serif text-[36px] font-medium leading-tight tracking-tight">
            {displayName}
          </h1>
          <p className="mt-1 text-sm text-muted">@{username}</p>
          {bio && (
            <p className="mt-4 max-w-[520px] text-[17px] leading-relaxed">{bio}</p>
          )}
          <p className="mt-4 text-sm text-muted">
            {copy.profile.posts(postCount)} · {copy.profile.echoes(echoCount)}
          </p>
        </div>
      </div>
      {action}
    </header>
  );
}
