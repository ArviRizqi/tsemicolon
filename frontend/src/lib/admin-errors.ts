export type AdminErrorCode =
  | "forbidden"
  | "notFound"
  | "invalid"
  | "rateLimited"
  | "self"
  | "isAdmin"
  | "serverError";
export type AdminResult = { ok: true } | { ok: false; code: AdminErrorCode };

export const adminErrorText: Record<AdminErrorCode, string> = {
  forbidden: "Tidak punya izin.",
  notFound: "Data tidak ditemukan (mungkin sudah dihapus).",
  invalid: "Permintaan tidak valid.",
  rateLimited: "Terlalu cepat. Coba lagi sebentar.",
  self: "Tidak bisa dilakukan pada akun Anda sendiri.",
  isAdmin: "Cabut peran admin dulu sebelum menonaktifkan akun ini.",
  serverError: "Terjadi masalah di server.",
};

