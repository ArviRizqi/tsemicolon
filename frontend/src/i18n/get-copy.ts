import type { Locale } from "./config";
import { en } from "./dictionaries/en";
import { id, type Dictionary } from "./dictionaries/id";

export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { id, en };

/**
 * Mengambil kamus untuk satu bahasa. Fungsi murni: aman dipanggil di server
 * maupun klien. Komponen server memperoleh `locale` dari getLocale()
 * (i18n/server.ts); komponen klien dari useLocale() (i18n/LocaleProvider).
 */
export function getCopy(locale: Locale): Dictionary {
  return dictionaries[locale];
}
