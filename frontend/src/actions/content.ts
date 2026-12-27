import { clientCall } from "@/lib/api";
import type { Lang, PostType, ReportReason } from "@/lib/types";

/** Galat dikembalikan sebagai kode; UI yang menerjemahkannya sesuai bahasa. */
export type ContentErrorCode =
  | "badImage"
  | "blobUnavailable"
  | "unauthorized"
  | "rateLimited"
  | "notFound"
  | "invalid"
  | "titleRequired"
  | "bodyRequired"
  | "bodyTooLong"
  | "sourceRequired"
  | "tooManyTags"
  | "serverError";
export type ContentResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; code: ContentErrorCode };

export const savePostAction = (input: {
  username: string;
  cover?: string;
  image?: string;
  excerpt?: string;
  type: PostType;
  lang: Lang;
  title?: string;
  body: string;
  source?: string;
  tags?: string;
}, id?: string) => clientCall<{ ok: true; slug: string }>("POST", id ? `/posts/${encodeURIComponent(id)}/edit` : "/posts", input) as Promise<ContentResult<{ slug: string }>>;

/** `targetId`: id tulisan, atau "thread:<id topik>". */
export const addCommentAction = (input: { targetId: string; body: string }) =>
  clientCall<{ ok: true }>("POST", "/comments", input) as Promise<ContentResult>;

export const createThreadAction = (input: { bookSlug: string; lang: Lang; title: string; body: string }) =>
  clientCall<{ ok: true; id: string }>("POST", "/threads", input) as Promise<ContentResult<{ id: string }>>;

export const reportPostAction = (input: { postId: string; reason: ReportReason; note?: string }) =>
  clientCall<{ ok: true }>("POST", `/posts/${encodeURIComponent(input.postId)}/report`, {
    reason: input.reason,
    note: input.note,
  }) as Promise<ContentResult>;
