import type { Prisma } from "../generated/prisma/client";
import type { Book, Post, Thread } from "./types";

export const postInclude = {
  author: { select: { id: true, username: true, displayName: true, bio: true } },
  _count: { select: { echoes: true, comments: true } },
} satisfies Prisma.PostInclude;

type PostRow = Prisma.PostGetPayload<{ include: typeof postInclude }>;

export function toPost(row: PostRow): Post {
  return {
    id: row.id,
    slug: row.slug,
    type: row.type,
    lang: row.lang,
    title: row.title ?? undefined,
    body: row.body,
    cover: row.cover ?? undefined,
    excerpt: row.excerpt ?? undefined,
    sourceNote: row.sourceNote ?? undefined,
    author: {
      id: row.author.id,
      username: row.author.username,
      displayName: row.author.displayName,
      bio: row.author.bio ?? undefined,
    },
    publishedAt: row.publishedAt.toISOString(),
    echoCount: row._count.echoes,
    commentCount: row._count.comments,
    tags: row.tags,
  };
}

export const visible = { deletedAt: null } satisfies Prisma.PostWhereInput;

export function toBook(row: { id: string; slug: string; title: string; author: string; blurb: unknown }): Book {
  const blurb = (row.blurb ?? {}) as Partial<Record<"id" | "en", string>>;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    author: row.author,
    blurb: { id: blurb.id ?? "", en: blurb.en ?? blurb.id ?? "" },
  };
}

export const threadInclude = {
  book: { select: { slug: true } },
  author: { select: { username: true, displayName: true } },
} satisfies Prisma.ThreadInclude;

type ThreadRow = Prisma.ThreadGetPayload<{ include: typeof threadInclude }>;

export function toThread(row: ThreadRow): Thread {
  return {
    id: row.id,
    bookSlug: row.book.slug,
    lang: row.lang,
    title: row.title,
    body: row.body,
    authorName: row.author.displayName,
    authorUsername: row.author.username,
    createdAt: row.createdAt.toISOString(),
  };
}
