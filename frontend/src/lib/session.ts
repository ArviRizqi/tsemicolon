import "server-only";
import { serverGetAuthed } from "./api";
import type { SessionUser } from "./types";

/**
 * Pengguna yang sedang masuk (dari backend lewat cookie sesi), atau null.
 * Peran dan status suspend ditentukan backend. Dipanggil di dalam <Suspense>.
 */
export async function getSessionUser(): Promise<(SessionUser & { isAdmin: boolean }) | null> {
  const data = await serverGetAuthed<{ user: SessionUser | null }>("/viewer").catch(() => undefined);
  const user = data?.user;
  return user ? { ...user, isAdmin: !!user.isAdmin } : null;
}
