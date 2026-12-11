import { clientCall } from "@/lib/api";

export type ToggleResult =
  | { ok: true; active: boolean }
  | { ok: false; code: "unauthorized" | "notFound" | "rateLimited" | "invalid" };

const call = (path: string) => clientCall<ToggleResult>("POST", path, {}) as Promise<ToggleResult>;

/** Gema: menyebarkan tulisan ke orang lain. Memanggil dua kali = mencabut. */
export const toggleEchoAction = (postId: string) => call(`/posts/${encodeURIComponent(postId)}/echo`);

/** Simpan: koleksi pribadi. */
export const toggleSaveAction = (postId: string) => call(`/posts/${encodeURIComponent(postId)}/save`);

export const toggleFollowAction = (username: string) => call(`/authors/${encodeURIComponent(username)}/follow`);
