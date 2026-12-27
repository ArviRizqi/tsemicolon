/**
 * Tipe data inti. Bentuknya sengaja mengikuti skema database yang direncanakan
 * (users, posts, echoes, saves, comments, books, threads, reports), supaya
 * mengganti data contoh dengan API nanti tidak mengubah komponen.
 */

export type PostType = "poem" | "prose" | "quote";

/** Kode bahasa tulisan (bukan bahasa antarmuka). Tambah di sini bila perlu. */
export type Lang = "id" | "en";

export interface Author {
  id: string;
  username: string;
  displayName: string;
  bio?: string;
}

export interface Post {
  excerpt?: string;
  cover?: string;
  id: string;
  /** Dipakai di URL: /tulisan/[slug] */
  slug: string;
  type: PostType;
  lang: Lang;
  /** Kutipan tidak punya judul. */
  title?: string;
  /**
   * Isi tulisan sebagai teks biasa.
   * - Puisi : baris dipisah "\n", bait dipisah satu baris kosong.
   * - Prosa : paragraf dipisah satu baris kosong.
   * - Kutipan: satu kalimat/paragraf.
   */
  body: string;
  /** Atribusi kutipan, misalnya "Karya sendiri" atau nama penulis asli. */
  sourceNote?: string;
  author: Author;
  /** ISO 8601 (UTC). */
  publishedAt: string;
  /** "Gema": pembaca menyebarkan tulisan ke orang lain. */
  echoCount: number;
  commentCount: number;
  tags: string[];
}

/**
 * Tanggapan pada tulisan, atau balasan pada topik diskusi. `postId` memuat id
 * tulisan, atau "thread:<id topik>" untuk balasan topik.
 */
export interface Comment {
  id: string;
  postId: string;
  authorName: string;
  authorUsername: string;
  body: string;
  /** ISO 8601 (UTC). */
  createdAt: string;
}

/** Buku yang bisa didiskusikan. Daftar dikurasi pengelola, bukan pengguna. */
export interface Book {
  id: string;
  slug: string;
  title: string;
  author: string;
  /** Deskripsi singkat per bahasa antarmuka. */
  blurb: Record<Lang, string>;
}

export interface BookSummary extends Book {
  topicCount: number;
  replyCount: number;
}

/** Topik diskusi di bawah satu buku; balasannya adalah Comment. */
export interface Thread {
  id: string;
  bookSlug: string;
  /** Bahasa isi topik (bukan bahasa antarmuka). */
  lang: Lang;
  title: string;
  body: string;
  authorName: string;
  authorUsername: string;
  /** ISO 8601 (UTC). */
  createdAt: string;
}

export interface WeeklyPrompt {
  id: string;
  text: string;
}

export type ReportReason = "plagiarism" | "spam" | "harassment" | "other";

export interface Report {
  id: string;
  postId: string;
  reason: ReportReason;
  note: string;
  reporter: string;
  createdAt: string;
}

/** Pengguna yang sedang masuk (mode demo: disimpan di browser). */
export interface SessionUser {
  username: string;
  displayName: string;
  email: string;
  /** Hanya untuk menampilkan tautan Admin; keamanan dicek ulang di server. */
  isAdmin?: boolean;
}

export type TypeFilter = PostType | "all";
export type LangFilter = Lang | "all";
