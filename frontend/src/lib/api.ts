/**
 * Klien REST untuk backend (folder ../backend).
 *
 * - Di server (komponen, "use cache"): memanggil API_URL langsung.
 * - Di browser: memanggil "/api/v1/..." di domain yang sama; next.config.ts
 *   meneruskannya ke backend (rewrite), jadi cookie sesi tidak lintas-situs
 *   dan tidak perlu CORS.
 */

const SERVER_BASE = process.env.API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    public status: number,
    public path: string,
  ) {
    super(`API ${status} ${path}`);
  }
}

/** GET dari server. `undefined` untuk 404; galat lain dilempar. `cookie`: teruskan sesi pengguna. */
export async function serverGet<T>(path: string, cookie?: string): Promise<T | undefined> {
  const response = await fetch(`${SERVER_BASE}/api/v1${path}`, {
    headers: cookie ? { cookie } : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status === 404) return undefined;
  if (!response.ok) throw new ApiError(response.status, path);
  return (await response.json()) as T;
}

/** Seperti serverGet, tapi menyertakan cookie permintaan saat ini (hanya di luar "use cache"). */
export async function serverGetAuthed<T>(path: string): Promise<T | undefined> {
  const { cookies } = await import("next/headers");
  const cookie = (await cookies()).toString();
  return serverGet<T>(path, cookie);
}

/** Panggilan dari browser. Selalu mengembalikan JSON berbentuk { ok, ... }. */
export async function clientCall<T extends { ok: boolean }>(
  method: "GET" | "POST",
  path: string,
  body?: unknown,
): Promise<T | { ok: false; code: "serverError" | "rateLimited" }> {
  try {
    const response = await fetch(`/api/v1${path}`, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = (await response.json()) as T;
    return data;
  } catch {
    return { ok: false, code: "serverError" };
  }
}
