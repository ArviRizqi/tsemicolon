import assert from "node:assert/strict";
import sharp from "sharp";
import { test } from "node:test";
import { prepareImage, isUpload } from "./covers";

test("cover: convert to WebP, limit dimensions and strip metadata", async () => {
  const bytes = await sharp({ create: { width: 1800, height: 900, channels: 3, background: "blue" } })
    .withMetadata().jpeg().toBuffer();
  const result = await prepareImage("data:image/jpeg;base64," + bytes.toString("base64"));
  const meta = await sharp(result).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height, meta.exif], ["webp", 1600, 800, undefined]);
  await assert.rejects(prepareImage("data:image/png;base64," + bytes.toString("base64")));
});

test("cover: reject invalid bytes, SVG and oversized payloads", async () => {
  for (const invalid of ["data:image/png;base64,Zm9v", "data:image/svg+xml;base64,Zm9v", "x".repeat(4200000)]) {
    await assert.rejects(prepareImage(invalid));
  }
  assert.ok(isUpload("https://abc.public.blob.vercel-storage.com/covers/123-abc.webp"));
  assert.ok(!isUpload("https://example.org/covers/123.webp"));
  assert.ok(!isUpload("auto"));
});
