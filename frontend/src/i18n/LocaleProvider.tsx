"use client";

import { createContext, useContext, type ReactNode } from "react";
import { defaultLocale, type Locale } from "./config";
import { getCopy, type Dictionary } from "./get-copy";

const LocaleContext = createContext<Locale>(defaultLocale);

/** Membagikan bahasa saat ini ke seluruh Client Component. Dipasang di layout. */
export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/** Kamus untuk bahasa saat ini, di Client Component. */
export function useCopy(): Dictionary {
  return getCopy(useLocale());
}
