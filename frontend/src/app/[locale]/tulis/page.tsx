import type { Metadata } from "next";
import { Suspense } from "react";
import { PostEditor } from "@/components/editor/PostEditor";
import { LoginGate } from "@/components/ui/LoginGate";
import { getCopy } from "@/i18n/get-copy";
import { getLocale } from "@/i18n/server";
import { getSessionUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const copy = getCopy(await getLocale());
  return { title: copy.editor.title, robots: { index: false } };
}

export default function WritePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-reading px-6 py-24" aria-hidden="true" />}>
      <WriteContent />
    </Suspense>
  );
}

async function WriteContent() {
  const locale = await getLocale();
  const copy = getCopy(locale);
  const user = await getSessionUser();
  if (!user) {
    return (
      <LoginGate
        locale={locale}
        path="/tulis"
        title={copy.editor.gateTitle}
        body={copy.editor.gateBody}
      />
    );
  }
  return <PostEditor key={user.username} username={user.username} />;
}
