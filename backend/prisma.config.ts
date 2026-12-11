import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Next.js membaca .env.local; Prisma CLI tidak. Muat keduanya (nilai yang sudah
// ada di lingkungan tidak ditimpa), .env.local lebih dulu.
config({ path: ".env.local", quiet: true });
config({ quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrasi butuh koneksi langsung (tanpa pooler): DIRECT_URL, atau
    // DATABASE_URL_UNPOOLED (nama yang dibuat Neon CLI / integrasi Vercel).
    // `prisma generate` tidak menyambung ke database, jadi nilai cadangan
    // terakhir hanya agar perintah itu tidak gagal saat .env belum ada.
    url:
      process.env.DIRECT_URL ??
      process.env.DATABASE_URL_UNPOOLED ??
      process.env.DATABASE_URL ??
      "postgresql://placeholder:placeholder@localhost:5432/placeholder",
  },
});
