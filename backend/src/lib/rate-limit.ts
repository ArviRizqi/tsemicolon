import type { Context } from "hono";
import { db } from "./db";

/**
 * Pembatas laju berbasis PostgreSQL (jendela tetap), atomik satu SQL. Disimpan
 * di database agar berlaku lintas instance serverless. Fail-open bila DB gagal.
 */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  try {
    const rows = await db.$queryRaw<{ count: number }[]>`
      INSERT INTO rate_limits (key, count, window_start)
      VALUES (${key}, 1, now())
      ON CONFLICT (key) DO UPDATE SET
        count = CASE
          WHEN rate_limits.window_start < now() - (${windowMs}::double precision * interval '1 millisecond')
          THEN 1 ELSE rate_limits.count + 1 END,
        window_start = CASE
          WHEN rate_limits.window_start < now() - (${windowMs}::double precision * interval '1 millisecond')
          THEN now() ELSE rate_limits.window_start END
      RETURNING count`;
    if (Math.random() < 0.01) {
      void db.$executeRaw`DELETE FROM rate_limits WHERE window_start < now() - interval '1 day'`.catch(() => {});
    }
    return Number(rows[0]?.count ?? 1) <= limit;
  } catch (error) {
    console.error("rate-limit gagal:", error);
    return true;
  }
}

/** Alamat klien. Di belakang rewrite Vercel/Cloudflare, ambil dari header yang mereka isi. */
export function clientIp(c: Context): string {
  const h = c.req.header.bind(c.req);
  return (
    h("x-vercel-forwarded-for") ||
    h("cf-connecting-ip") ||
    h("x-forwarded-for")?.split(",")[0]?.trim() ||
    h("x-real-ip") ||
    "unknown"
  );
}
