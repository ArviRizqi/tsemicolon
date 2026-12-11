import { NextResponse, type NextRequest } from "next/server";
import {
  defaultLocale,
  isLocale,
  localeCookie,
  locales,
  type Locale,
} from "./i18n/config";

/**
 * Memilih bahasa untuk alamat tanpa awalan bahasa ("/", "/jelajahi"):
 * 1. pilihan tersimpan di cookie, 2. header Accept-Language, 3. bila tidak
 * ada bahasa yang didukung (mis. "es"), Inggris sebagai bahasa umum.
 * Tanpa header sama sekali (mis. crawler), pakai bahasa bawaan situs.
 */
function negotiate(request: NextRequest): Locale {
  const saved = request.cookies.get(localeCookie)?.value;
  if (isLocale(saved)) return saved;

  const header = request.headers.get("accept-language");
  if (!header) return defaultLocale;

  const preferred = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { base: tag.toLowerCase().split("-")[0], q: q ? Number(q) : 1 };
    })
    .filter((entry) => !Number.isNaN(entry.q))
    .sort((a, b) => b.q - a.q);

  for (const { base } of preferred) {
    if (isLocale(base)) return base;
  }
  return "en";
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const current = locales.find(
    (locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`),
  );

  if (!current) {
    const url = request.nextUrl.clone();
    url.pathname = `/${negotiate(request)}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  // Ingat bahasa yang terakhir dikunjungi untuk kunjungan berikutnya ke "/".
  const response = NextResponse.next();
  if (request.cookies.get(localeCookie)?.value !== current) {
    response.cookies.set(localeCookie, current, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  // Lewati file internal Next.js dan semua file statis (yang memuat titik).
  matcher: ["/((?!_next|api|.*\\..*).*)"],
};
