import type { Metadata } from "next";
import { defaultLocale, localizedHref, locales, type Locale } from "./config";

/**
 * Tautan kanonis dan hreflang untuk satu halaman, supaya mesin pencari tahu
 * versi bahasa lainnya. `path` tanpa awalan bahasa, mis. "/jelajahi".
 */
export function languageAlternates(
  locale: Locale,
  path: string,
): NonNullable<Metadata["alternates"]> {
  const languages: Record<string, string> = Object.fromEntries(
    locales.map((l) => [l, localizedHref(l, path)]),
  );
  languages["x-default"] = localizedHref(defaultLocale, path);
  return { canonical: localizedHref(locale, path), languages };
}
