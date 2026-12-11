import type { Metadata } from "next";
import { Suspense } from "react";
import { CollectionView } from "@/components/collection/CollectionView";
import { LoginGate } from "@/components/ui/LoginGate";
import { getCopy } from "@/i18n/get-copy";
import { getLocale } from "@/i18n/server";
import { getMyPosts, getSavedPosts } from "@/lib/data";
import { getSessionUser } from "@/lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const copy = getCopy(await getLocale());
  return { title: copy.collection.title, robots: { index: false } };
}

export default function CollectionPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-reading px-6 py-24" aria-hidden="true" />}>
      <CollectionContent />
    </Suspense>
  );
}

async function CollectionContent() {
  const locale = await getLocale();
  const copy = getCopy(locale);
  const user = await getSessionUser();
  if (!user) {
    return (
      <LoginGate
        locale={locale}
        path="/koleksi"
        title={copy.collection.gateTitle}
        body={copy.collection.gateBody}
      />
    );
  }
  const [savedPosts, minePosts] = await Promise.all([
    getSavedPosts(),
    getMyPosts(),
  ]);
  return <CollectionView savedPosts={savedPosts} minePosts={minePosts} />;
}
