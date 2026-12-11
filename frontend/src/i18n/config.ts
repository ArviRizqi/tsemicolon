/**
 * Konfigurasi bahasa antarmuka. Ini bahasa UI (menu, tombol, halaman statis),
 * BUKAN bahasa tulisan; setiap tulisan punya tag bahasanya sendiri (Post.lang).
 *
 * Modul ini murni (tanpa import dari Next/React) supaya aman dipakai di
 * proxy, server, dan klien.
 */

export const locales = ["id", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "id";

/** Cookie yang mengingat pilihan bahasa, dibaca proxy untuk mengarahkan "/". */
export const localeCookie = "NEXT_LOCALE";

export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/** Tag BCP 47 untuk Intl (format tanggal dan angka). */
export const intlLocale: Record<Locale, string> = {
  id: "id-ID",
  en: "en-US",
};

/** Nama bahasa dalam bahasanya sendiri (untuk pengalih bahasa). */
export const localeNames: Record<Locale, string> = {
  id: "Bahasa Indonesia",
  en: "English",
};

/** Kode pendek untuk tombol pengalih dan label kartu. */
export const localeCodes: Record<Locale, string> = {
  id: "ID",
  en: "EN",
};

/** "/jelajahi" menjadi "/id/jelajahi"; "/" menjadi "/id". Query ikut terbawa. */
export function localizedHref(locale: Locale, path: string): string {
  if (path === "/") return `/${locale}`;
  return `/${locale}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Memisahkan awalan bahasa: "/en/jelajahi" menjadi { locale: "en", path: "/jelajahi" }. */
export function splitLocalePath(pathname: string): {
  locale: Locale | null;
  path: string;
} {
  const [, first, ...rest] = pathname.split("/");
  if (isLocale(first)) return { locale: first, path: `/${rest.join("/")}` };
  return { locale: null, path: pathname };
}

/** Alamat yang sama dalam bahasa lain: "/id/jelajahi" menjadi "/en/jelajahi". */
export function swapLocale(pathname: string, target: Locale): string {
  const { path } = splitLocalePath(pathname);
  return localizedHref(target, path.length > 1 ? path.replace(/\/$/, "") : "/");
}
