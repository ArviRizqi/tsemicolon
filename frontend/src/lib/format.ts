import { intlLocale, type Locale } from "@/i18n/config";

/**
 * Pemformat murni (tanpa Date.now) supaya hasilnya sama di server dan klien
 * dan aman untuk prerender.
 */

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** "11 November 2026" / "November 11, 2026" (zona waktu UTC supaya konsisten). */
export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

/** "11 Nov 2026" / "Nov 11, 2026", untuk kartu feed yang lebih ringkas. */
export function formatDateShort(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

/** "Hujan di Ujung Januari!" menjadi "hujan-di-ujung-januari". */
export function slugify(text: string, maxLength = 50): string {
  const slug = text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
  return slug || "tulisan";
}

/** Memecah teks menjadi blok yang dipisah baris kosong (bait atau paragraf). */
export function splitBlocks(text: string): string[] {
  return text
    .trim()
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
}

/** Memecah satu bait menjadi baris-barisnya. */
export function splitLines(block: string): string[] {
  return block.split("\n").map((line) => line.trimEnd());
}

/** Batas cuplikan di kartu: semua jenis tulisan tampil sama ringkasnya. */
export const previewLimits = { poemLines: 8, quoteChars: 160, proseChars: 320 } as const;

function cutAtWord(text: string, max: number): string {
  if (text.length <= max) return text;
  const slice = text.slice(0, max);
  const lastSpace = slice.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice).trimEnd()}…`;
}

/**
 * Cuplikan untuk kartu. Puisi dipotong per baris (bait dipertahankan),
 * kutipan dan prosa dipotong per kata. `truncated` menentukan apakah
 * tautan "Baca selengkapnya" perlu ditampilkan.
 */
export function getPreview(post: {
  type: "poem" | "prose" | "quote";
  body: string;
}): { text: string; truncated: boolean } {
  if (post.type === "poem") {
    const out: string[] = [];
    let count = 0;
    let truncated = false;
    for (const stanza of splitBlocks(post.body)) {
      const lines = splitLines(stanza);
      const room = previewLimits.poemLines - count;
      if (room <= 0) {
        truncated = true;
        break;
      }
      if (lines.length > room) {
        out.push([...lines.slice(0, room), "…"].join("\n"));
        truncated = true;
        break;
      }
      out.push(stanza);
      count += lines.length;
    }
    return { text: out.join("\n\n"), truncated };
  }

  const flat = splitBlocks(post.body).join(" ");
  const max = post.type === "quote" ? previewLimits.quoteChars : previewLimits.proseChars;
  const text = cutAtWord(flat, max);
  return { text, truncated: flat.length > max };
}
