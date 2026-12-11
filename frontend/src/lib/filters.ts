import type { LangFilter, TypeFilter } from "./types";

export type Sort = "newest" | "echoed";

/** Filter daftar tulisan; satu-satunya sumbernya adalah query string di URL. */
export interface PostFilters {
  q: string;
  type: TypeFilter;
  lang: LangFilter;
  tag: string;
  sort: Sort;
  page: number;
}

type RawParams = Record<string, string | string[] | undefined> | URLSearchParams;

function pick(params: RawParams, key: string): string {
  if (params instanceof URLSearchParams) return params.get(key) ?? "";
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/** Membaca query string apa adanya dari pengguna: nilai tak dikenal jatuh ke bawaan. */
export function parseFilters(params: RawParams): PostFilters {
  const type = pick(params, "type");
  const lang = pick(params, "lang");
  const page = Number.parseInt(pick(params, "page"), 10);
  return {
    q: pick(params, "q").trim().slice(0, 100),
    type: type === "poem" || type === "prose" || type === "quote" ? type : "all",
    lang: lang === "id" || lang === "en" ? lang : "all",
    tag: pick(params, "tag").trim().toLowerCase().slice(0, 24),
    sort: pick(params, "sort") === "echoed" ? "echoed" : "newest",
    page: Number.isFinite(page) && page > 1 ? Math.min(page, 10_000) : 1,
  };
}

/** Query string dari filter; nilai bawaan tidak ditulis supaya URL tetap pendek. */
export function filtersToQuery(filters: Partial<PostFilters>): string {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.type && filters.type !== "all") params.set("type", filters.type);
  if (filters.lang && filters.lang !== "all") params.set("lang", filters.lang);
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.sort && filters.sort !== "newest") params.set("sort", filters.sort);
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  const query = params.toString();
  return query ? `?${query}` : "";
}
