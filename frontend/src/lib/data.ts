import { cacheLife, cacheTag } from "next/cache";
import type { Locale } from "@/i18n/config";
import { serverGet, serverGetAuthed } from "./api";
import type { Author, Book, BookSummary, Comment, Lang, Post, PostType, Thread, WeeklyPrompt } from "./types";

/**
 * Lapisan akses data: memanggil REST API backend (lihat ../backend). Halaman
 * dan komponen HANYA memanggil fungsi di sini.
 *
 * Konvensi cache (Cache Components):
 * - Fungsi publik memakai "use cache" + cacheLife + cacheTag. Backend
 *   memanggil POST /api/revalidate (webhook) setelah penulisan untuk
 *   menyegarkan tag; tanpa itu cache tetap kedaluwarsa dalam hitungan menit.
 * - Fungsi yang bergantung pada pengguna (koleksi) TIDAK di-cache dan
 *   meneruskan cookie sesi.
 * - Pemanggil harus menunggu `await connection()` di dalam <Suspense> agar
 *   build tidak memanggil API.
 */

// ─── Tulisan ─────────────────────────────────────────────────────────────

export interface PostQuery {
  q?: string;
  type?: PostType;
  lang?: Lang;
  tag?: string;
  sort?: "newest" | "echoed";
  page?: number;
}

export interface PostPage {
  posts: Post[];
  total: number;
  page: number;
  pageCount: number;
}

/** Daftar tulisan dengan pencarian, filter, urutan, dan pagination (dikerjakan backend). */
export async function queryPosts(query: PostQuery): Promise<PostPage> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value !== undefined && value !== "") params.set(key, String(value));
  const result = await serverGet<PostPage>(`/posts?${params}`);
  if (!result) throw new Error("posts");
  cacheTag(...result.posts.map((p) => `post:${p.id}`));
  return result;
}

/** Tag terpopuler, untuk halaman Jelajahi. */
export async function getPopularTags(limit = 12): Promise<string[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  return (await serverGet<string[]>(`/tags/popular?limit=${limit}`)) ?? [];
}

export async function getPostBySlug(slug: string): Promise<Post | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  const post = await serverGet<Post>(`/posts/${encodeURIComponent(slug)}`);
  if (post) cacheTag(`post:${post.id}`);
  return post;
}

/** Tulisan satu penulis (terbaru dulu). */
export async function getPostsByAuthor(username: string, limit = 50): Promise<Post[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts", `user:${username}`);
  const posts = (await serverGet<Post[]>(`/authors/${encodeURIComponent(username)}/posts`)) ?? [];
  return posts.slice(0, limit);
}

export async function getAuthor(username: string): Promise<Author | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`user:${username}`);
  return serverGet<Author>(`/authors/${encodeURIComponent(username)}`);
}

// ─── Khusus pengguna (tanpa cache) ───────────────────────────────────────

/** Tulisan yang disimpan pengguna saat ini. */
export async function getSavedPosts(): Promise<Post[]> {
  return (await serverGetAuthed<Post[]>("/me/saved")) ?? [];
}

/** Tulisan yang diterbitkan pengguna saat ini. */
export async function getMyPosts(): Promise<Post[]> {
  return (await serverGetAuthed<Post[]>("/me/posts")) ?? [];
}

// ─── Komentar dan balasan ────────────────────────────────────────────────

/** Tanggapan pada tulisan, atau balasan topik bila `targetId` berbentuk "thread:<id>". */
export async function getCommentsForPost(targetId: string): Promise<Comment[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`comments:${targetId}`);
  return (await serverGet<Comment[]>(`/comments?target=${encodeURIComponent(targetId)}`)) ?? [];
}

// ─── Prompt pekanan ──────────────────────────────────────────────────────

export async function getWeeklyPrompt(locale: Locale): Promise<WeeklyPrompt> {
  "use cache";
  cacheLife("hours");
  cacheTag("weekly-prompt");
  return (await serverGet<WeeklyPrompt>(`/prompt?locale=${locale}`)) ?? { id: "none", text: "" };
}

// ─── Buku dan topik diskusi ──────────────────────────────────────────────

export async function getBookSummaries(): Promise<BookSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("threads", "books");
  return (await serverGet<BookSummary[]>("/books")) ?? [];
}

export async function getBook(slug: string): Promise<Book | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("books");
  return serverGet<Book>(`/books/${encodeURIComponent(slug)}`);
}

export async function getThreadsForBook(slug: string): Promise<Thread[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("threads");
  return (await serverGet<Thread[]>(`/books/${encodeURIComponent(slug)}/threads`)) ?? [];
}

export async function getThread(id: string): Promise<Thread | undefined> {
  "use cache";
  cacheLife("minutes");
  cacheTag("threads", `thread:${id}`);
  return serverGet<Thread>(`/threads/${encodeURIComponent(id)}`);
}

/** Jumlah balasan per topik (id topik -> jumlah) untuk satu buku. */
export async function getReplyCounts(bookSlug: string): Promise<Record<string, number>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("threads");
  return (await serverGet<Record<string, number>>(`/books/${encodeURIComponent(bookSlug)}/reply-counts`)) ?? {};
}
