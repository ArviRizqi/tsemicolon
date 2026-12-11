import { Hono } from "hono";
import type { Prisma } from "../generated/prisma/client";
import { db } from "../lib/db";
import { pageSize } from "../lib/limits";
import { postInclude, threadInclude, toBook, toPost, toThread, visible } from "../lib/serialize";

export const publicRoutes = new Hono();

const types = ["poem", "prose", "quote"] as const;
const langs = ["id", "en"] as const;

publicRoutes.get("/posts", async (c) => {
  const type = types.find((t) => t === c.req.query("type"));
  const lang = langs.find((l) => l === c.req.query("lang"));
  const tag = c.req.query("tag")?.slice(0, 40);
  const q = c.req.query("q")?.trim().slice(0, 100);
  const sort = c.req.query("sort") === "echoed" ? "echoed" : "newest";
  const reqPage = Number(c.req.query("page")) || 1;

  const where: Prisma.PostWhereInput = {
    ...visible,
    ...(type && { type }),
    ...(lang && { lang }),
    ...(tag && { tags: { has: tag } }),
    ...(q && {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { body: { contains: q, mode: "insensitive" } },
        { author: { displayName: { contains: q, mode: "insensitive" } } },
        { author: { username: { contains: q, mode: "insensitive" } } },
        { tags: { has: q.toLowerCase() } },
      ],
    }),
  };
  const total = await db.post.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, reqPage), pageCount);
  const rows = await db.post.findMany({
    where,
    include: postInclude,
    orderBy:
      sort === "echoed"
        ? [{ echoes: { _count: "desc" } }, { publishedAt: "desc" }]
        : [{ publishedAt: "desc" }],
    skip: (page - 1) * pageSize,
    take: pageSize,
  });
  return c.json({ posts: rows.map(toPost), total, page, pageCount });
});

publicRoutes.get("/tags/popular", async (c) => {
  const limit = Math.min(Number(c.req.query("limit")) || 12, 50);
  const rows = await db.$queryRaw<{ tag: string }[]>`
    SELECT tag FROM (SELECT unnest(tags) AS tag FROM posts WHERE deleted_at IS NULL) t
    GROUP BY tag ORDER BY count(*) DESC, tag ASC LIMIT ${limit}`;
  return c.json(rows.map((r) => r.tag));
});

publicRoutes.get("/posts/:slug", async (c) => {
  const row = await db.post.findFirst({ where: { slug: c.req.param("slug"), ...visible }, include: postInclude });
  return row ? c.json(toPost(row)) : c.json({ ok: false, code: "notFound" }, 404);
});

publicRoutes.get("/authors/:username", async (c) => {
  const row = await db.user.findUnique({
    where: { username: c.req.param("username") },
    select: { id: true, username: true, displayName: true, bio: true },
  });
  if (!row) return c.json({ ok: false, code: "notFound" }, 404);
  return c.json({ id: row.id, username: row.username, displayName: row.displayName, bio: row.bio ?? undefined });
});

publicRoutes.get("/authors/:username/posts", async (c) => {
  const rows = await db.post.findMany({
    where: { author: { username: c.req.param("username") }, ...visible },
    include: postInclude,
    orderBy: { publishedAt: "desc" },
    take: 50,
  });
  return c.json(rows.map(toPost));
});

/** target: id tulisan, atau "thread:<id>". */
publicRoutes.get("/comments", async (c) => {
  const target = c.req.query("target") ?? "";
  const isThread = target.startsWith("thread:");
  const rows = await db.comment.findMany({
    where: isThread ? { threadId: target.slice(7) } : { postId: target },
    orderBy: { createdAt: "asc" },
    include: { author: { select: { username: true, displayName: true } } },
    take: 500,
  });
  return c.json(
    rows.map((r) => ({
      id: r.id,
      postId: target,
      authorName: r.author.displayName,
      authorUsername: r.author.username,
      body: r.body,
      createdAt: r.createdAt.toISOString(),
    })),
  );
});

publicRoutes.get("/prompt", async (c) => {
  const locale = c.req.query("locale") === "en" ? "en" : "id";
  const row = await db.weeklyPrompt.findFirst({ where: { startsAt: { lte: new Date() } }, orderBy: { startsAt: "desc" } });
  const text = (row?.text ?? {}) as Partial<Record<"id" | "en", string>>;
  return c.json({ id: row?.id ?? "none", text: text[locale] ?? text.id ?? "" });
});

publicRoutes.get("/books", async (c) => {
  const [books, replies] = await Promise.all([
    db.book.findMany({ orderBy: { title: "asc" }, include: { _count: { select: { threads: true } } } }),
    db.$queryRaw<{ book_id: string; n: bigint }[]>`
      SELECT t.book_id, count(c.id) AS n FROM threads t JOIN comments c ON c.thread_id = t.id GROUP BY t.book_id`,
  ]);
  const byBook = new Map(replies.map((r) => [r.book_id, Number(r.n)]));
  return c.json(books.map((b) => ({ ...toBook(b), topicCount: b._count.threads, replyCount: byBook.get(b.id) ?? 0 })));
});

publicRoutes.get("/books/:slug", async (c) => {
  const row = await db.book.findUnique({ where: { slug: c.req.param("slug") } });
  return row ? c.json(toBook(row)) : c.json({ ok: false, code: "notFound" }, 404);
});

publicRoutes.get("/books/:slug/threads", async (c) => {
  const rows = await db.thread.findMany({
    where: { book: { slug: c.req.param("slug") } },
    include: threadInclude,
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return c.json(rows.map(toThread));
});

publicRoutes.get("/books/:slug/reply-counts", async (c) => {
  const rows = await db.comment.groupBy({
    by: ["threadId"],
    where: { thread: { book: { slug: c.req.param("slug") } } },
    _count: { _all: true },
  });
  const counts: Record<string, number> = {};
  for (const r of rows) if (r.threadId) counts[r.threadId] = r._count._all;
  return c.json(counts);
});

publicRoutes.get("/threads/:id", async (c) => {
  const row = await db.thread.findUnique({ where: { id: c.req.param("id") }, include: threadInclude });
  return row ? c.json(toThread(row)) : c.json({ ok: false, code: "notFound" }, 404);
});
