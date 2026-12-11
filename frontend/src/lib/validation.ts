export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** 3-20 karakter: huruf kecil, angka, garis bawah. */
export function isUsername(value: string): boolean {
  return /^[a-z0-9_]{3,20}$/.test(value.trim().toLowerCase());
}

export function isPasswordValid(value: string): boolean {
  return value.length >= 8;
}

/**
 * Hanya terima tujuan di situs ini ("/..."), bukan URL luar atau "//host".
 * Mencegah open redirect lewat parameter ?next=.
 */
export function safeNext(value: string | null | undefined): string {
  if (value && value.startsWith("/") && !value.startsWith("//")) return value;
  return "/";
}

/** "#Hujan, kehilangan ,hujan" menjadi ["hujan", "kehilangan"]. */
export function parseTags(input: string): string[] {
  const seen = new Set<string>();
  for (const part of input.split(",")) {
    const tag = part.trim().replace(/^#+/, "").toLowerCase();
    if (tag) seen.add(tag);
  }
  return [...seen];
}
