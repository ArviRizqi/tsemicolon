"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { signOutAction } from "@/actions/auth";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import { localizedHref } from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";
import { clearViewer, useSession, useViewerReady } from "@/lib/stores";

/**
 * Bagian kanan header yang bergantung pada status login. Sebelum status
 * diketahui (server dan hidrasi) ruangnya ditahan agar tata letak tidak
 * bergeser.
 */
export function AuthNav() {
  const router = useRouter();
  const ready = useViewerReady();
  const session = useSession();
  const [pending, startTransition] = useTransition();
  const locale = useLocale();
  const copy = useCopy();

  if (!ready) {
    return <div aria-hidden="true" className="h-11 w-[150px]" />;
  }

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <ButtonLink href={localizedHref(locale, "/masuk")} variant="ghost">
          {copy.auth.login}
        </ButtonLink>
        <ButtonLink href={localizedHref(locale, "/daftar")}>{copy.auth.signup}</ButtonLink>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <ButtonLink href={localizedHref(locale, "/tulis")} variant="outline">
        {copy.auth.write}
      </ButtonLink>
      {session.isAdmin && (
        <Link
          href={localizedHref(locale, "/admin")}
          className="hidden min-h-11 items-center px-3 text-sm font-medium hover:underline sm:inline-flex"
        >
          Admin
        </Link>
      )}
      <Link
        href={localizedHref(locale, `/penulis/${session.username}`)}
        aria-label={`${copy.auth.myProfile}: ${session.displayName}`}
        title={copy.auth.myProfile}
        className="inline-flex size-11 items-center justify-center"
      >
        <Avatar name={session.displayName} />
      </Link>
      <Button
        variant="ghost"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            await signOutAction();
            clearViewer();
            router.refresh();
          })
        }
      >
        {copy.auth.logout}
      </Button>
    </div>
  );
}
