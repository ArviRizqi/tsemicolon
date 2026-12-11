import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { sign, verify } from "hono/jwt";
import { db } from "./db";

export const COOKIE = "tsem_session";
const MAX_AGE = 60 * 60 * 24 * 30;

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET belum diatur (minimal 16 karakter).");
  return s;
}

const secure = () => process.env.NODE_ENV === "production" || !!process.env.VERCEL;

export async function startSession(c: Context, userId: string) {
  const now = Math.floor(Date.now() / 1000);
  const token = await sign({ sub: userId, iat: now, exp: now + MAX_AGE }, secret(), "HS256");
  setCookie(c, COOKIE, token, { httpOnly: true, sameSite: "Lax", secure: secure(), path: "/", maxAge: MAX_AGE });
}

export function endSession(c: Context) {
  deleteCookie(c, COOKIE, { path: "/" });
}

export interface Viewer {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: "USER" | "ADMIN";
}

/** Pengguna dari cookie. Peran/suspend dibaca dari DB di tiap permintaan. */
export async function getViewer(c: Context): Promise<Viewer | null> {
  const token = getCookie(c, COOKIE);
  if (!token) return null;
  let sub: unknown;
  try {
    sub = (await verify(token, secret(), "HS256")).sub;
  } catch {
    return null;
  }
  if (typeof sub !== "string") return null;
  const u = await db.user.findUnique({
    where: { id: sub },
    select: { id: true, username: true, displayName: true, email: true, role: true, suspendedAt: true },
  });
  if (!u || u.suspendedAt) return null;
  return { id: u.id, username: u.username, displayName: u.displayName, email: u.email, role: u.role };
}
