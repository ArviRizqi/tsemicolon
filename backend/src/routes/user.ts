import { choices, prepareImage, uploadCover, removeCover } from "../lib/covers";
import { bodyLimit } from "hono/body-limit";
import { Hono } from "hono";
import { Prisma } from "../generated/prisma/client";
import { db } from "../lib/db";
import { slugify } from "../lib/slug";
import {
  bodyMaxLength, commentMaxLength, maxTags, reportNoteMaxLength, sourceMaxLength,
  titleMaxLength, topicBodyMaxLength, topicTitleMaxLength,
} from "../lib/limits";
import { dummyHash, hashPassword, verifyPassword } from "../lib/password";
import { clientIp, rateLimit } from "../lib/rate-limit";
import { revalidate } from "../lib/revalidate";
import { postInclude, toPost, visible } from "../lib/serialize";
import { endSession, getViewer, startSession, type Viewer } from "../lib/session";
import type { Lang, PostType, ReportReason } from "../lib/types";
import { isEmail, isPasswordValid, isUsername, parseTags } from "../lib/validation";

export type Env = { Variables: { viewer: Viewer | null } };
export const userRoutes = new Hono<Env>();

const TEN_MINUTES = 10 * 60_000;
const reserved = new Set([
  "admin", "administrator", "root", "support", "help", "moderator", "mod",
  "tsemicolon", "official", "staff", "system", "null", "undefined",
]);
const types: PostType[] = ["poem", "prose", "quote"];
const langs: Lang[] = ["id", "en"];
const reasons: ReportReason[] = ["plagiarism", "spam", "harassment", "other"];

const clean = (t: unknown) => String(t ?? "").replace(/\u0000/g, "").replace(/\r\n/g, "\n").trim();
const STATUS = { unauthorized: 401, notFound: 404, rateLimited: 429, serverError: 500 } as const;

async function body(c: { req: { json: () => Promise<unknown> } }): Promise<Record<string, unknown>> {
  try {
    const b = await c.req.json();
    return b && typeof b === "object" ? (b as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

// ─── Auth ────────────────────────────────────────────────────────────────

async function login(c: import("hono").Context, email: string, password: string) {
  const ip = clientIp(c);
  if (!(await rateLimit(`login-ip:${ip}`, 30, TEN_MINUTES)) || !(await rateLimit(`login:${email}`, 8, TEN_MINUTES))) {
    return c.json({ ok: false, code: "rateLimited" }, 429);
  }
  const user = await db.user.findUnique({ where: { email } });
  const ok = await verifyPassword(password, user?.passwordHash ?? (await dummyHash()));
  if (!user || !user.passwordHash || !ok) return c.json({ ok: false, code: "invalidCredentials" }, 401);
  if (user.suspendedAt) return c.json({ ok: false, code: "accountSuspended" }, 403);
  await startSession(c, user.id);
  return c.json({ ok: true });
}

userRoutes.post("/auth/login", async (c) => {
  const b = await body(c);
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  if (!isEmail(email)) return c.json({ ok: false, field: "email", code: "emailInvalid" }, 400);
  if (!password || password.length > 200) return c.json({ ok: false, field: "password", code: "passwordShort" }, 400);
  return login(c, email, password);
});

userRoutes.post("/auth/signup", async (c) => {
  const b = await body(c);
  const displayName = String(b.displayName ?? "").trim().slice(0, 60);
  const username = String(b.username ?? "").trim().toLowerCase();
  const email = String(b.email ?? "").trim().toLowerCase();
  const password = String(b.password ?? "");
  const bad = (field: string, code: string) => c.json({ ok: false, field, code }, 400);

  if (!displayName) return bad("displayName", "nameRequired");
  if (!isUsername(username)) return bad("username", "usernameInvalid");
  if (reserved.has(username)) return bad("username", "usernameReserved");
  if (!isEmail(email)) return bad("email", "emailInvalid");
  if (!isPasswordValid(password) || password.length > 200) return bad("password", "passwordShort");
  if (!(await rateLimit(`signup:${clientIp(c)}`, 5, 60 * 60_000))) return c.json({ ok: false, code: "rateLimited" }, 429);

  try {
    await db.user.create({ data: { username, displayName, email, passwordHash: await hashPassword(password) } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const exists = await db.user.findUnique({ where: { email }, select: { id: true } });
      return c.json(exists ? { ok: false, field: "email", code: "emailTaken" } : { ok: false, field: "username", code: "usernameTaken" }, 409);
    }
    console.error("signup gagal", error);
    return c.json({ ok: false, code: "serverError" }, 500);
  }
  return login(c, email, password);
});

userRoutes.post("/auth/logout", (c) => {
  endSession(c);
  return c.json({ ok: true });
});

// ─── Status & koleksi pengguna ───────────────────────────────────────────

userRoutes.get("/viewer", async (c) => {
  c.header("Cache-Control", "no-store");
  const v = c.get("viewer");
  if (!v) return c.json({ user: null });
  const [echoes, saves, follows] = await Promise.all([
    db.echo.findMany({ where: { userId: v.id }, select: { postId: true }, take: 5000 }),
    db.save.findMany({ where: { userId: v.id }, select: { postId: true }, take: 5000 }),
    db.follow.findMany({ where: { followerId: v.id }, select: { following: { select: { username: true } } }, take: 5000 }),
  ]);
  return c.json({
    user: { username: v.username, displayName: v.displayName, email: v.email, isAdmin: v.role === "ADMIN" },
    echoed: echoes.map((r) => r.postId),
    saved: saves.map((r) => r.postId),
    following: follows.map((r) => r.following.username),
  });
});

userRoutes.get("/me/saved", async (c) => {
  c.header("Cache-Control", "no-store");
  const v = c.get("viewer");
  if (!v) return c.json({ ok: false, code: "unauthorized" }, 401);
  const saves = await db.save.findMany({
    where: { userId: v.id, post: visible },
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { post: { include: postInclude } },
  });
  return c.json(saves.map((s) => toPost(s.post)));
});

userRoutes.get("/me/posts", async (c) => {
  c.header("Cache-Control", "no-store");
  const v = c.get("viewer");
  if (!v) return c.json({ ok: false, code: "unauthorized" }, 401);
  const rows = await db.post.findMany({ where: { authorId: v.id, ...visible }, include: postInclude, orderBy: { publishedAt: "desc" }, take: 200 });
  return c.json(rows.map(toPost));
});

// ─── Penulisan (perlu login) ─────────────────────────────────────────────

type Guard = { v: Viewer } | { err: Response };
async function guard(c: import("hono").Context<Env>, key: string, limit: number, windowMs: number): Promise<Guard> {
  const v = c.get("viewer");
  if (!v) return { err: c.json({ ok: false, code: "unauthorized" }, 401) };
  if (!(await rateLimit(`${key}:${v.id}`, limit, windowMs))) return { err: c.json({ ok: false, code: "rateLimited" }, 429) };
  return { v };
}
const fail = (c: import("hono").Context, code: string) =>
  c.json({ ok: false, code }, ((STATUS as Record<string, number>)[code] ?? 400) as 400) as Response;

async function savePost(c: import("hono").Context<Env>, id?: string) {
  const g = await guard(c, "post", 20, 60 * 60_000);
  if ("err" in g) return g.err;
  const b = await body(c);
  const type = b.type as PostType;
  const lang = b.lang as Lang;
  if (!types.includes(type) || !langs.includes(lang)) return fail(c, "invalid");
  const isQuote = type === "quote";
  const title = clean(b.title), text = String(b.body ?? "").replace(/\u0000/g, "").replace(/\r\n?/g, "\n"), source = clean(b.source);
  const tags = parseTags(String(b.tags ?? "")).map((t) => t.slice(0, 24));

  if (!isQuote && (!title || title.length > titleMaxLength)) return fail(c, "titleRequired");
  if (text.trim().length < (isQuote ? 3 : 10)) return fail(c, "bodyRequired");
  if (text.length > bodyMaxLength[type]) return fail(c, "bodyTooLong");
  if (isQuote && (!source || source.length > sourceMaxLength)) return fail(c, "sourceRequired");
  if (tags.length > maxTags) return fail(c, "tooManyTags");

  if (b.username !== undefined && b.username !== g.v.username) return fail(c, "unauthorized");
  const excerpt = !isQuote && typeof b.excerpt === "string" && b.excerpt.trim() ? b.excerpt : null;
  if (excerpt && (excerpt.length > 700 || !text.includes(excerpt))) return fail(c, "invalid");
  const existing = id ? await db.post.findFirst({
    where: { id, authorId: g.v.id, ...visible }, select: { cover: true, updatedAt: true },
  }) : null;
  if (id && !existing) return fail(c, "notFound");
  let cover = existing?.cover ?? null;
  let uploaded: string | undefined;
  if (b.cover === "upload") {
    if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) return fail(c, "blobUnavailable");
    const image = await prepareImage(b.image).catch(() => null);
    if (!image) return fail(c, "badImage");
    try { uploaded = await uploadCover(image); }
    catch { return fail(c, "blobUnavailable"); }
    cover = uploaded;
  } else if (b.cover !== undefined) {
    if (typeof b.cover !== "string" || !choices.includes(b.cover)) return fail(c, "invalid");
    cover = b.cover === "auto" ? null : b.cover;
  }
  const data = { cover, type, lang, title: isQuote ? null : title, body: text, sourceNote: isQuote ? source : null, tags, excerpt };
  if (id) {
    const [updated] = await db.post.updateManyAndReturn({
      where: { id, authorId: g.v.id, updatedAt: existing?.updatedAt, ...visible }, data, select: { slug: true },
    }).catch(async (error) => {
      await removeCover(uploaded);
      throw error;
    });
    if (!updated) {
      await removeCover(uploaded);
      return fail(c, "notFound");
    }
    if (existing?.cover !== cover) await removeCover(existing?.cover);
    await revalidate("posts", "post:" + id, "user:" + g.v.username);
    return c.json({ ok: true, slug: updated.slug });
  }

  const base = slugify(isQuote ? text : title);
  for (let attempt = 0; attempt < 4; attempt++) {
    const slug = `${base}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      await db.post.create({
        data: { slug, ...data, authorId: g.v.id },
      });
      await revalidate("posts", `user:${g.v.username}`);
      return c.json({ ok: true, slug });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") continue;
      await removeCover(uploaded);
      console.error("createPost gagal", error);
      return fail(c, "serverError");
    }
  }
  await removeCover(uploaded);
  return fail(c, "serverError");
}
const postLimit = bodyLimit({
  maxSize: 4400000,
  onError: c => c.json({ ok: false, code: "badImage" }, 413),
});
userRoutes.post("/posts", postLimit, (c) => savePost(c));
userRoutes.post("/posts/:id/edit", postLimit, (c) => savePost(c, c.req.param("id")));

userRoutes.post("/comments", async (c) => {
  const g = await guard(c, "comment", 30, 60_000);
  if ("err" in g) return g.err;
  const b = await body(c);
  const text = clean(b.body);
  if (text.length < 2) return fail(c, "bodyRequired");
  if (text.length > commentMaxLength) return fail(c, "bodyTooLong");
  const targetId = String(b.targetId ?? "");

  if (targetId.startsWith("thread:")) {
    const threadId = targetId.slice(7);
    const thread = await db.thread.findUnique({ where: { id: threadId }, select: { id: true } });
    if (!thread) return fail(c, "notFound");
    await db.comment.create({ data: { body: text, authorId: g.v.id, threadId } });
    await revalidate(`comments:${targetId}`, "threads");
  } else {
    const post = await db.post.findFirst({ where: { id: targetId, ...visible }, select: { id: true } });
    if (!post) return fail(c, "notFound");
    await db.comment.create({ data: { body: text, authorId: g.v.id, postId: post.id } });
    await revalidate(`comments:${targetId}`, `post:${post.id}`);
  }
  return c.json({ ok: true });
});

userRoutes.post("/threads", async (c) => {
  const g = await guard(c, "thread", 10, 60 * 60_000);
  if ("err" in g) return g.err;
  const b = await body(c);
  const title = clean(b.title), text = clean(b.body);
  if (!langs.includes(b.lang as Lang)) return fail(c, "invalid");
  if (!title || title.length > topicTitleMaxLength) return fail(c, "titleRequired");
  if (text.length < 5) return fail(c, "bodyRequired");
  if (text.length > topicBodyMaxLength) return fail(c, "bodyTooLong");
  const book = await db.book.findUnique({ where: { slug: String(b.bookSlug ?? "") }, select: { id: true } });
  if (!book) return fail(c, "notFound");
  const thread = await db.thread.create({
    data: { bookId: book.id, lang: b.lang as Lang, title, body: text, authorId: g.v.id },
    select: { id: true },
  });
  await revalidate("threads");
  return c.json({ ok: true, id: thread.id });
});

userRoutes.post("/posts/:id/report", async (c) => {
  const g = await guard(c, "report", 10, 60 * 60_000);
  if ("err" in g) return g.err;
  const b = await body(c);
  if (!reasons.includes(b.reason as ReportReason)) return fail(c, "invalid");
  const post = await db.post.findFirst({ where: { id: c.req.param("id"), ...visible }, select: { id: true } });
  if (!post) return fail(c, "notFound");
  const existing = await db.report.findFirst({ where: { reporterId: g.v.id, postId: post.id, status: "OPEN" }, select: { id: true } });
  if (!existing) {
    await db.report.create({
      data: { reporterId: g.v.id, postId: post.id, reason: b.reason as ReportReason, note: clean(b.note).slice(0, reportNoteMaxLength) },
    });
  }
  return c.json({ ok: true });
});

// ─── Gema / Simpan / Ikuti ───────────────────────────────────────────────

async function toggle(c: import("hono").Context<Env>, kind: "echo" | "save") {
  const g = await guard(c, "write", 120, 60_000);
  if ("err" in g) return g.err;
  const postId = c.req.param("id") ?? "";
  const post = await db.post.findFirst({ where: { id: postId, ...visible }, select: { id: true } });
  if (!post) return fail(c, "notFound");
  const key = { userId_postId: { userId: g.v.id, postId } };
  const data = { userId: g.v.id, postId };
  const existing = kind === "echo" ? await db.echo.findUnique({ where: key }) : await db.save.findUnique({ where: key });
  if (kind === "echo") {
    if (existing) await db.echo.delete({ where: key });
    else await db.echo.createMany({ data, skipDuplicates: true });
  } else if (existing) await db.save.delete({ where: key });
  else await db.save.createMany({ data, skipDuplicates: true });
  if (kind === "echo") await revalidate(`post:${postId}`);
  return c.json({ ok: true, active: !existing });
}
userRoutes.post("/posts/:id/echo", (c) => toggle(c, "echo"));
userRoutes.post("/posts/:id/save", (c) => toggle(c, "save"));

userRoutes.post("/authors/:username/follow", async (c) => {
  const g = await guard(c, "write", 120, 60_000);
  if ("err" in g) return g.err;
  const username = c.req.param("username");
  if (username === g.v.username) return fail(c, "invalid");
  const target = await db.user.findUnique({ where: { username }, select: { id: true } });
  if (!target) return fail(c, "notFound");
  const key = { followerId_followingId: { followerId: g.v.id, followingId: target.id } };
  const existing = await db.follow.findUnique({ where: key });
  if (existing) await db.follow.delete({ where: key });
  else await db.follow.createMany({ data: { followerId: g.v.id, followingId: target.id }, skipDuplicates: true });
  return c.json({ ok: true, active: !existing });
});
