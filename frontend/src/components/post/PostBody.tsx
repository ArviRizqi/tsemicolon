import type { Locale } from "@/i18n/config";
import type { Post } from "@/lib/types";
import { PostPreview } from "./PostPreview";
import { Verse } from "./Verse";

export type PostContentData = Pick<Post, "type" | "lang" | "body" | "sourceNote">;

export function PostContent({ post }: { post: PostContentData }) {
  const text = <Verse text={post.body} />;
  return (
    <div lang={post.lang} className="whitespace-pre-wrap wrap-anywhere font-serif leading-[1.85]">
      {post.type === "quote" ? (
        <figure>
          <blockquote className="text-[30px] leading-[1.4] tracking-tight sm:text-[36px]">{text}</blockquote>
          {post.sourceNote && <figcaption className="mt-4 font-sans text-sm text-muted">{post.sourceNote}</figcaption>}
        </figure>
      ) : <p className={post.type === "poem" ? "text-[23px]" : "text-[21px]"}>{text}</p>}
    </div>
  );
}

export function PostBody({ post, href, locale }: { post: Post; href: string; locale: Locale }) {
  return <PostPreview post={post} href={href} locale={locale} />;
}
