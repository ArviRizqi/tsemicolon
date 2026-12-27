import { put, del } from "@vercel/blob";
import sharp from "sharp";

export const choices = ["auto", "none", "rain", "birds", "room", "train"];
export const isUpload = (value?: string | null) =>
  !!value && /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/covers\/[\w-]+\.webp$/i.test(value);

export async function removeCover(value?: string | null) {
  if (!value || !isUpload(value)) return;
  try { await del(value); }
  catch { console.warn("Gagal membersihkan sampul Blob", new URL(value).pathname); }
}

export async function prepareImage(input: unknown) {
  if (typeof input !== "string" || input.length > 4194400) throw Error("invalid");
  const header = /^data:image\/(jpeg|png|webp);base64,/.exec(input);
  if (!header) throw Error("invalid");
  const bytes = Buffer.from(input.slice(header[0].length), "base64");
  if (bytes.length > 3 * 1024 * 1024) throw Error("invalid");
  const image = sharp(bytes, { limitInputPixels: 25000000, failOn: "warning" });
  const meta = await image.metadata();
  if (meta.format !== header[1] || (meta.pages ?? 1) > 1) throw Error("invalid");
  // Re-encode instead of serving original bytes; strip EXIF, including GPS.
  return image.rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 }).toBuffer();
}

export async function uploadCover(image: Buffer) {
  const blob = await put("covers/" + crypto.randomUUID() + ".webp", image, {
    access: "public", contentType: "image/webp", addRandomSuffix: true,
  });
  return blob.url;
}
