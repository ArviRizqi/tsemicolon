/**
 * Menjadikan seseorang admin (atau mencabutnya) langsung di database.
 * Admin pertama harus dibuat dengan cara ini; selanjutnya bisa lewat halaman /admin/pengguna.
 *
 * Pakai:  node scripts/make-admin.mjs email@contoh.com
 *         node scripts/make-admin.mjs email@contoh.com --revoke
 * Butuh DATABASE_URL (di .env / .env.local, atau diberikan lewat environment).
 */
import "dotenv/config";
import { config } from "dotenv";
import pg from "pg";

config({ path: ".env.local" });
const url = process.env.DIRECT_URL ?? process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;

const args = process.argv.slice(2);
const revoke = args.includes("--revoke");
const email = args.find((a) => !a.startsWith("--"));
if (!email) {
  console.error("Pemakaian: node scripts/make-admin.mjs <email> [--revoke]");
  process.exit(1);
}
if (!url) {
  console.error("DATABASE_URL belum diatur.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();
const result = await client.query(
  "UPDATE users SET role = $1, updated_at = now() WHERE email = $2 RETURNING username",
  [revoke ? "USER" : "ADMIN", email.trim().toLowerCase()],
);
await client.end();

if (result.rowCount === 0) {
  console.error("Tidak ada pengguna dengan email itu (daftar dulu lewat situs).");
  process.exit(1);
}
console.log(`@${result.rows[0].username} sekarang ${revoke ? "pengguna biasa" : "ADMIN"}.`);
