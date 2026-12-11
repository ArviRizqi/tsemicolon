import type { PostType } from "./types";

/**
 * Batas panjang. Menjaga platform tetap fokus pada sastra pendek: tanpa
 * batas, prosa akan melebar menjadi cerpen. Server harus memvalidasi ulang
 * dengan angka yang sama.
 */
export const bodyMaxLength: Record<PostType, number> = {
  quote: 280,
  poem: 3000,
  prose: 10000, // kira-kira 1.500 kata
};

export const titleMaxLength = 100;
export const sourceMaxLength = 120;
export const maxTags = 5;
export const tagMaxLength = 24;
export const commentMaxLength = 1000;
export const topicTitleMaxLength = 120;
export const topicBodyMaxLength = 3000;
export const reportNoteMaxLength = 300;
/** Jumlah tulisan per halaman di beranda dan Jelajahi. */
export const pageSize = 5;
