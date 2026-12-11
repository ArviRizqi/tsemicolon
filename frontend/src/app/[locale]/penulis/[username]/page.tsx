import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { FollowButton } from "@/components/post/FollowButton";
import { PostCard } from "@/components/post/PostCard";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { getCopy } from "@/i18n/get-copy";
import { languageAlternates } from "@/i18n/metadata";
import { getLocale } from "@/i18n/server";
import { getAuthor, getPostsByAuthor } from "@/lib/data";

export async function generateMetadata(
  props: PageProps<"/[locale]/penulis/[username]">,
): Promise<Metadata> {
  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const { username } = await props.params;
  const author = await getAuthor(username);
  if (!author) return { title: copy.profile.notFoundTitle, robots: { index: false } };
  return {
    title: author.displayName,
    description: author.bio,
    alternates: languageAlternates(locale, `/penulis/${author.username}`),
  };
}

export default function AuthorPage(props: PageProps<"/[locale]/penulis/[username]">) {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[60vh] max-w-reading px-6" aria-hidden="true" />}>
      <AuthorContent params={props.params} />
    </Suspense>
  );
}

async function AuthorContent({
  params,
}: {
  params: PageProps<"/[locale]/penulis/[username]">["params"];
}) {
  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const { username } = await params;
  const author = await getAuthor(username);
  if (!author) notFound();

  const posts = await getPostsByAuthor(username);
  const echoTotal = posts.reduce((sum, post) => sum + post.echoCount, 0);

  return (
    <div className="mx-auto max-w-reading px-6 pb-24 pt-12">
      <ProfileHeader
        displayName={author.displayName}
        username={author.username}
        bio={author.bio}
        postCount={posts.length}
        echoCount={echoTotal}
        locale={locale}
        action={<FollowButton username={author.username} />}
      />
      {posts.length === 0 ? (
        <p className="py-16 text-muted">{copy.profile.empty}</p>
      ) : (
        posts.map((post) => <PostCard key={post.id} post={post} locale={locale} />)
      )}
    </div>
  );
}
