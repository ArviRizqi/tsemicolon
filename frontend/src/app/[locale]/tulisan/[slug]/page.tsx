import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CommentsSection } from "@/components/post/CommentsSection";
import { PostReader } from "@/components/post/PostReader";
import { localizedHref } from "@/i18n/config";
import { getCopy } from "@/i18n/get-copy";
import { languageAlternates } from "@/i18n/metadata";
import { getLocale } from "@/i18n/server";
import { getCommentsForPost, getPostBySlug, getPostsByAuthor } from "@/lib/data";

export async function generateMetadata(
  props: PageProps<"/[locale]/tulisan/[slug]">,
): Promise<Metadata> {
  await connection();
  const locale = await getLocale();
  const copy = getCopy(locale);
  const { slug } = await props.params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: copy.reader.notFoundTitle, robots: { index: false } };

  const title = post.title ?? copy.reader.quoteBy(post.author.displayName);
  const description = post.body.replace(/\s+/g, " ").slice(0, 160);
  return {
    title,
    description,
    openGraph: { type: "article", title, description },
    alternates: languageAlternates(locale, `/tulisan/${post.slug}`),
  };
}

export default function PostPage(props: PageProps<"/[locale]/tulisan/[slug]">) {
  return (
    <Suspense fallback={<div className="ink-loading" aria-busy="true" />}>
      <PostContent params={props.params} />
    </Suspense>
  );
}

async function PostContent({ params }: { params: PageProps<"/[locale]/tulisan/[slug]">["params"] }) {
  await connection();
  const locale = await getLocale();
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <div className="chapter-page">
      <PostReader post={post} locale={locale} />
      <div className="responses" id={"responses-post-" + post.id}>
        <Suspense fallback={<div className="ink-loading" aria-busy="true" />}>
          <Afterword post={post} locale={locale} />
        </Suspense>
      </div>
    </div>
  );
}

async function Afterword({post, locale}: {
  post: NonNullable<Awaited<ReturnType<typeof getPostBySlug>>>;
  locale: Awaited<ReturnType<typeof getLocale>>;
}) {
  const copy = getCopy(locale);
  const [comments, authorPosts] = await Promise.all([
    getCommentsForPost(post.id),
    getPostsByAuthor(post.author.username, 8),
  ]);
  const others = authorPosts.filter((candidate) => candidate.id !== post.id).slice(0, 3);

  return (
    <>
      <CommentsSection targetId={post.id} seed={comments} />

      {others.length > 0 && (
        <section aria-labelledby="lainnya" className="afterword">
          <h2
            id="lainnya"
            className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-muted"
          >
            {copy.reader.moreFrom(post.author.displayName)}
          </h2>
          <ul>
            {others.map((other) => (
              <li key={other.id} className="border-b border-line py-4">
                <Link
                  href={localizedHref(locale, `/tulisan/${other.slug}`)}
                  lang={other.lang}
                  className="font-serif text-[22px] leading-[1.3] hover:underline"
                >
                  {other.title ?? other.body}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
