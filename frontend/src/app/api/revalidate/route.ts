import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Webhook dari backend: setelah ada penulisan, backend mengirim daftar tag
 * yang harus disegarkan. Dilindungi REVALIDATE_SECRET (sama di kedua sisi).
 */
export async function POST(request: NextRequest) {
  const expected = process.env.REVALIDATE_SECRET ?? "";
  const given = request.headers.get("x-revalidate-secret") ?? "";
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  if (!expected || a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const { tags } = (await request.json().catch(() => ({}))) as { tags?: unknown };
  if (!Array.isArray(tags)) return NextResponse.json({ ok: false }, { status: 400 });
  for (const tag of tags.slice(0, 50)) if (typeof tag === "string") revalidateTag(tag, { expire: 0 });
  return NextResponse.json({ ok: true });
}
