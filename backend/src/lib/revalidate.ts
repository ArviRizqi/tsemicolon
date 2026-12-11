/**
 * Memberi tahu frontend bahwa data bertag tertentu berubah, supaya cache
 * halamannya diperbarui. Tanpa FRONTEND_URL / REVALIDATE_SECRET, dilewati
 * (cache frontend tetap kedaluwarsa sendiri dalam hitungan menit).
 */
export async function revalidate(...tags: string[]): Promise<void> {
  const url = process.env.FRONTEND_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!url || !secret || tags.length === 0) return;
  try {
    await fetch(`${url.replace(/\/$/, "")}/api/revalidate`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-revalidate-secret": secret },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(4000),
    });
  } catch (error) {
    console.error("revalidate gagal:", error);
  }
}
