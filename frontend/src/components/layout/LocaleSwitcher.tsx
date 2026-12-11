"use client";

import { usePathname } from "next/navigation";
import {
  localeCodes,
  localeCookie,
  localeNames,
  locales,
  swapLocale,
  type Locale,
} from "@/i18n/config";
import { useCopy, useLocale } from "@/i18n/LocaleProvider";

/**
 * Pengalih bahasa antarmuka: tautan ke halaman yang sama dalam bahasa lain.
 * Pilihan diingat lewat cookie supaya kunjungan berikutnya ke "/" langsung
 * ke bahasa itu.
 */
/**
 * Pakai <a> biasa (muat ulang penuh), bukan <Link>: root layout berganti antar
 * bahasa, dan navigasi lunak membuang atribut data-theme pada <html>. Muat
 * ulang menjalankan skrip tema lagi sebelum paint, jadi tema tetap sama.
 */
/** Simpan pilihan bahasa agar proxy mengarahkan kunjungan berikutnya. */
function rememberLocale(target: Locale) {
  document.cookie = `${localeCookie}=${target}; path=/; max-age=31536000; samesite=lax`;
}

export function LocaleSwitcher() {
  const pathname = usePathname();
  const current = useLocale();
  const copy = useCopy();

  return (
    <div role="group" aria-label={copy.locale.label} className="flex items-center">
      {locales.map((target) => {
        const active = target === current;
        return (
          <a
            key={target}
            href={swapLocale(pathname, target)}
            lang={target}
            hrefLang={target}
            aria-current={active ? "true" : undefined}
            aria-label={`${localeCodes[target]} – ${active ? localeNames[target] : copy.locale.switchTo(localeNames[target])}`}
            title={localeNames[target]}
            onClick={() => rememberLocale(target)}
            className={`inline-flex min-h-11 min-w-9 items-center justify-center px-1 text-[13px] font-medium tracking-wide ${
              active ? "text-ink underline underline-offset-4" : "text-muted hover:text-ink"
            }`}
          >
            {localeCodes[target]}
          </a>
        );
      })}
    </div>
  );
}
