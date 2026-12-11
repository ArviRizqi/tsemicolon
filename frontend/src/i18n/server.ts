import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { isLocale, type Locale } from "./config";

/**
 * Bahasa untuk permintaan saat ini, dibaca dari segmen /[locale] di URL tanpa
 * perlu dioper lewat prop. Hanya untuk Server Component dan utilitas server
 * (tidak berfungsi di Client Component).
 */
export async function getLocale(): Promise<Locale> {
  const value = await rootLocale();
  if (!isLocale(value)) notFound();
  return value;
}
