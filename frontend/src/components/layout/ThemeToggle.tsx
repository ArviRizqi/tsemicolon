"use client";

import { MoonIcon, SunIcon } from "@/components/ui/Icon";
import { useCopy } from "@/i18n/LocaleProvider";

/**
 * Tombol tema terang/gelap. Ikon dipilih lewat CSS (varian `dark:`), bukan
 * state React, sehingga HTML server selalu cocok dengan klien dan tidak
 * berkedip. Pilihan disimpan di localStorage ("theme"); bila belum ada,
 * skrip di <head> mengikuti pengaturan sistem.
 */
export function ThemeToggle() {
  const copy = useCopy();

  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      window.localStorage.setItem("theme", next);
    } catch {
      /* penyimpanan diblokir: tema tetap berlaku selama sesi ini */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={copy.theme.toggle}
      title={copy.theme.toggle}
      className="inline-flex size-11 items-center justify-center rounded-full text-muted transition-colors hover:text-ink"
    >
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </button>
  );
}
