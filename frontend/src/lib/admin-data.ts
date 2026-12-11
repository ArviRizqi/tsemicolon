import "server-only";
import { notFound } from "next/navigation";
import { serverGetAuthed } from "./api";
import { getSessionUser } from "./session";

export const PAGE_SIZE = 20;

/** Non-admin (atau belum masuk) mendapat 404; backend juga menolak dengan 403. */
export async function requireAdminPage() {
  const user = await getSessionUser();
  if (!user || !user.isAdmin) notFound();
  return user;
}

export function pageParam(value: string | string[] | undefined): number {
  const n = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(n) && n >= 1 && n <= 10_000 ? n : 1;
}

export function strParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value ?? "").slice(0, 80).trim();
}

async function get<T>(path: string, params: Record<string, string | number> = {}): Promise<T> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  const data = await serverGetAuthed<T>(`/admin${path}?${qs}`);
  if (!data) notFound();
  return data;
}

export interface AdminLogRow { id: string; adminUsername: string; action: string; summary: string; createdAt: string }

export const getAdminOverview = () =>
  get<{ users: number; suspended: number; posts: number; hidden: number; openReports: number; comments: number; threads: number; logs: AdminLogRow[] }>("/overview");

export interface AdminReportRow {
  id: string; reason: string; note: string; status: string; createdAt: string;
  reporter: { username: string };
  post: { id: string; slug: string; type: string; title: string | null; body: string; deletedAt: string | null; author: { username: string } } | null;
  comment: { id: string; body: string; author: { username: string }; post: { slug: string } | null } | null;
  thread: { id: string; title: string; body: string; author: { username: string }; book: { slug: string } } | null;
}
export const getAdminReports = (status: string, page: number) =>
  get<{ total: number; rows: AdminReportRow[] }>("/reports", { status, page });

export interface AdminPostRow {
  id: string; slug: string; type: "poem" | "prose" | "quote"; lang: string; title: string | null; body: string;
  publishedAt: string; deletedAt: string | null; author: { username: string }; _count: { reports: number };
}
export const getAdminPosts = (q: string, state: string, page: number) =>
  get<{ total: number; rows: AdminPostRow[] }>("/posts", { q, state, page });

export interface AdminUserRow {
  id: string; username: string; displayName: string; email: string; role: "USER" | "ADMIN";
  suspendedAt: string | null; createdAt: string; _count: { posts: number; comments: number };
}
export const getAdminUsers = (q: string, filter: string, page: number) =>
  get<{ total: number; rows: AdminUserRow[] }>("/users", { q, filter, page });
