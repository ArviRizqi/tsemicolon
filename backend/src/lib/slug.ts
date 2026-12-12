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
