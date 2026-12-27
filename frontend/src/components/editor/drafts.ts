import type { Lang, Post, PostType } from "@/lib/types";

export interface Manuscript {
  type: PostType;
  lang: Lang;
  title: string;
  body: string;
  tags: string;
  source: string;
  excerpt: string;
  cover?: string;
  time: number;
}
export type Draft = Manuscript & { key: string; postId?: string; history: Manuscript[] };

export function blank(lang: Lang, post?: Post): Draft {
  return {
    key: crypto.randomUUID(), postId: post?.id, time: Date.now(), history: [],
    cover: post?.cover,
    type: post?.type ?? "poem", lang: post?.lang ?? lang,
    title: post?.title ?? "", body: post?.body ?? "", source: post?.sourceNote ?? "",
    tags: post?.tags.join(", ") ?? "", excerpt: post?.excerpt ?? "",
  };
}

export function revise(current: Draft, patch: Partial<Manuscript>, checkpoint = false): Draft {
  const { history, key, postId, ...previous } = current;
  const time = Date.now();
  const save = (current.title || current.body || current.source || current.tags) &&
    (checkpoint || time - (history[0]?.time ?? 0) > 60000);
  return { ...previous, key, postId, ...patch, time,
    history: save ? [previous, ...history].slice(0, 15) : history };
}
