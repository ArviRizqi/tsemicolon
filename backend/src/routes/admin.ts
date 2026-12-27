import { removeCover } from "../lib/covers";
import { Hono } from "hono";
import { db } from "../lib/db";
import { rateLimit } from "../lib/rate-limit";
import { revalidate } from "../lib/revalidate";
import type { Viewer } from "../lib/session";
import type { Env } from "./user";

export const adminRoutes = new Hono<Env>();

const PAGE_SIZE = 20;
type AdminErrorCode = "forbidden" | "notFound" | "invalid" | "rateLimited" | "self" | "isAdmin" | "serverError";
type Result = { ok: true } | { ok: false; code: AdminErrorCode };
const STATUS: Record<AdminErrorCode, number> = {
  forbidden: 403, notFound: 404, invalid: 400, rateLimited: 429, self: 400, isAdmin: 400, serverError: 500,
};

// Semua rute admin: peran dibaca dari DB (getViewer), non-admin ditolak.
adminRoutes.use("*", async (c, next) => {
  const v = c.get("viewer");
  if (!v || v.role !== "ADMIN") return c.json({ ok: false, code: "forbidden" }, 403);
  if (!(await rateLimit(`admin:${v.id}`, 240, 60_000))) return c.json({ ok: false, code: "rateLimited" }, 429);
  c.header("Cache-Control", "no-store");
  await next();
});

const num = (v: string | undefined) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 10_000 ? n : 1;
};
const str = (v: string | undefined) => (v ?? "").slice(0, 80).trim();
const skip = (page: number) => (page - 1) * PAGE_SIZE;

// ─── Data ────────────────────────────────────────────────────────────────

adminRoutes.get("/overview", async (c) => {
  const [users, suspended, posts, hidden, openReports, comments, threads, logs] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { suspendedAt: { not: null } } }),
    db.post.count({ where: { deletedAt: null } }),
    db.post.count({ where: { deletedAt: { not: null } } }),
    db.report.count({ where: { status: "OPEN" } }),
    db.comment.count(),
    db.thread.count(),
    db.adminLog.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  return c.json({ users, suspended, posts, hidden, openReports, comments, threads, logs });
});

adminRoutes.get("/reports", async (c) => {
  const s = c.req.query("status");
  const status = s === "RESOLVED" || s === "DISMISSED" ? s : "OPEN";
  const page = num(c.req.query("page"));
  const where = { status } as const;
  const [total, rows] = await Promise.all([
    db.report.count({ where }),
    db.report.findMany({
      where,
      orderBy: { createdAt: status === "OPEN" ? "asc" : "desc" },
      skip: skip(page),
      take: PAGE_SIZE,
      include: {
        reporter: { select: { username: true } },
        post: { select: { id: true, slug: true, type: true, title: true, body: true, deletedAt: true, author: { select: { username: true } } } },
        comment: { select: { id: true, body: true, author: { select: { username: true } }, post: { select: { slug: true } } } },
        thread: { select: { id: true, title: true, body: true, author: { select: { username: true } }, book: { select: { slug: true } } } },
      },
    }),
  ]);
  return c.json({ total, rows });
});

adminRoutes.get("/posts", async (c) => {
  const q = str(c.req.query("q"));
  const st = c.req.query("state");
  const state = st === "visible" || st === "hidden" ? st : "all";
  const where = {
    ...(state === "visible" ? { deletedAt: null } : state === "hidden" ? { deletedAt: { not: null } } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { body: { contains: q, mode: "insensitive" as const } },
            { author: { username: { contains: q.toLowerCase() } } },
          ],
        }
      : {}),
  };
  const page = num(c.req.query("page"));
  const [total, rows] = await Promise.all([
    db.post.count({ where }),
    db.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: skip(page),
      take: PAGE_SIZE,
      select: {
        id: true, slug: true, type: true, lang: true, title: true, body: true, publishedAt: true, deletedAt: true,
        author: { select: { username: true } },
        _count: { select: { reports: { where: { status: "OPEN" } } } },
      },
    }),
  ]);
  return c.json({ total, rows });
});

adminRoutes.get("/users", async (c) => {
  const q = str(c.req.query("q"));
  const f = c.req.query("filter");
  const filter = f === "suspended" || f === "admin" ? f : "all";
  const where = {
    ...(filter === "suspended" ? { suspendedAt: { not: null } } : filter === "admin" ? { role: "ADMIN" as const } : {}),
    ...(q
      ? {
          OR: [
            { username: { contains: q.toLowerCase() } },
            { email: { contains: q.toLowerCase() } },
            { displayName: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const page = num(c.req.query("page"));
  const [total, rows] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: skip(page),
      take: PAGE_SIZE,
      select: {
        id: true, username: true, displayName: true, email: true, role: true, suspendedAt: true, createdAt: true,
        _count: { select: { posts: true, comments: true } },
      },
    }),
  ]);
  return c.json({ total, rows });
});

// ─── Aksi ────────────────────────────────────────────────────────────────

type Admin = { id: string; username: string };
async function log(admin: Admin, action: string, targetType: string, targetId: string, summary = "") {
  await db.adminLog.create({
    data: { adminId: admin.id, adminUsername: admin.username, action, targetType, targetId, summary: summary.slice(0, 200) },
  });
}
const excerpt = (t: string | null | undefined, n = 60) => (t ?? "").replace(/\s+/g, " ").trim().slice(0, n);

function route(
  path: string,
  fn: (admin: Viewer, params: Record<string, string>, body: Record<string, unknown>) => Promise<Result>,
) {
  adminRoutes.post(path, async (c) => {
    const admin = c.get("viewer")!;
    let body: Record<string, unknown> = {};
    try {
      const j = await c.req.json();
      if (j && typeof j === "object") body = j as Record<string, unknown>;
    } catch {}
    try {
      const r = await fn(admin, c.req.param() as Record<string, string>, body);
      return c.json(r, r.ok ? 200 : (STATUS[r.code] as 400));
    } catch (error) {
      console.error("aksi admin gagal", error);
      return c.json({ ok: false, code: "serverError" }, 500);
    }
  });
}

route("/posts/:id/hidden", async (admin, { id }, b) => {
  const hidden = b.hidden === true;
  const post = await db.post.findUnique({ where: { id }, select: { id: true, title: true, body: true, author: { select: { username: true } } } });
  if (!post) return { ok: false, code: "notFound" };
  await db.post.update({ where: { id }, data: { deletedAt: hidden ? new Date() : null } });
  await log(admin, hidden ? "post.hide" : "post.restore", "post", id, excerpt(post.title ?? post.body));
  await revalidate("posts", `post:${id}`, `user:${post.author.username}`);
  return { ok: true };
});

route("/posts/:id/delete", async (admin, { id }) => {
  const post = await db.post.findUnique({ where: { id }, select: { id: true, title: true, body: true, author: { select: { username: true } } } });
  if (!post) return { ok: false, code: "notFound" };
  const deleted = await db.post.delete({ where: { id } });
  await removeCover(deleted.cover);
  await log(admin, "post.delete", "post", id, excerpt(post.title ?? post.body));
  await revalidate("posts", `post:${id}`, `comments:${id}`, `user:${post.author.username}`);
  return { ok: true };
});

route("/reports/:id/resolve", async (admin, { id }, b) => {
  const status = b.status;
  if (status !== "RESOLVED" && status !== "DISMISSED") return { ok: false, code: "invalid" };
  const report = await db.report.findUnique({ where: { id }, select: { id: true } });
  if (!report) return { ok: false, code: "notFound" };
  await db.report.update({ where: { id }, data: { status } });
  await log(admin, status === "DISMISSED" ? "report.dismiss" : "report.resolve", "report", id);
  return { ok: true };
});

route("/reports/:id/takedown", async (admin, { id }) => {
  const report = await db.report.findUnique({ where: { id }, select: { id: true, postId: true, commentId: true, threadId: true } });
  if (!report) return { ok: false, code: "notFound" };

  if (report.postId) {
    const post = await db.post.findUnique({ where: { id: report.postId }, select: { id: true, title: true, body: true, author: { select: { username: true } } } });
    if (post) {
      await db.post.update({ where: { id: post.id }, data: { deletedAt: new Date() } });
      await log(admin, "post.hide", "post", post.id, `via laporan: ${excerpt(post.title ?? post.body)}`);
      await revalidate("posts", `post:${post.id}`, `user:${post.author.username}`);
    }
    await db.report.updateMany({ where: { postId: report.postId, status: "OPEN" }, data: { status: "RESOLVED" } });
  } else if (report.commentId) {
    const comment = await db.comment.findUnique({ where: { id: report.commentId }, select: { id: true, body: true, postId: true, threadId: true } });
    if (comment) {
      await log(admin, "comment.delete", "comment", comment.id, excerpt(comment.body));
      await db.comment.delete({ where: { id: comment.id } });
      await revalidate(`comments:${comment.postId ?? `thread:${comment.threadId}`}`, comment.postId ? `post:${comment.postId}` : "threads");
    }
  } else if (report.threadId) {
    const thread = await db.thread.findUnique({ where: { id: report.threadId }, select: { id: true, title: true } });
    if (thread) {
      await log(admin, "thread.delete", "thread", thread.id, excerpt(thread.title));
      await db.thread.delete({ where: { id: thread.id } });
      await revalidate("threads", `thread:${thread.id}`);
    }
  }
  await db.report.updateMany({ where: { id: report.id, status: "OPEN" }, data: { status: "RESOLVED" } });
  return { ok: true };
});

route("/users/:id/suspended", async (admin, { id }, b) => {
  const suspended = b.suspended === true;
  if (id === admin.id) return { ok: false, code: "self" };
  const user = await db.user.findUnique({ where: { id }, select: { id: true, username: true, role: true } });
  if (!user) return { ok: false, code: "notFound" };
  if (suspended && user.role === "ADMIN") return { ok: false, code: "isAdmin" };
  await db.user.update({ where: { id }, data: { suspendedAt: suspended ? new Date() : null } });
  await log(admin, suspended ? "user.suspend" : "user.unsuspend", "user", id, `@${user.username}`);
  await revalidate(`user:${user.username}`);
  return { ok: true };
});

route("/users/:id/role", async (admin, { id }, b) => {
  const role = b.role;
  if (role !== "USER" && role !== "ADMIN") return { ok: false, code: "invalid" };
  if (id === admin.id) return { ok: false, code: "self" };
  const user = await db.user.findUnique({ where: { id }, select: { id: true, username: true, suspendedAt: true } });
  if (!user) return { ok: false, code: "notFound" };
  if (role === "ADMIN" && user.suspendedAt) return { ok: false, code: "invalid" };
  await db.user.update({ where: { id }, data: { role } });
  await log(admin, role === "ADMIN" ? "user.promote" : "user.demote", "user", id, `@${user.username}`);
  return { ok: true };
});
