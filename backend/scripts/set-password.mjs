/**
 * Mengatur ulang kata sandi seorang pengguna langsung di database (belum ada
 * fitur "lupa sandi" lewat email). Format hash HARUS sama dengan
 * src/lib/password.ts (scrypt$N$r$p$salt$hash).
 *
 * Pakai (di server, lewat Docker):
 *   docker compose run --rm migrator node scripts/set-password.mjs email@contoh.com 'sandi-baru-panjang'
 * Pakai (lokal): node scripts/set-password.mjs email@contoh.com 'sandi-baru'   (butuh DATABASE_URL di .env)
 */
import "dotenv/config";
import { randomBytes, scrypt } from "node:crypto";
import { promisify } from "node:util";
import pg from "pg";

const [email, password] = process.argv.slice(2);
if (!email || !password || password.length < 8) {
  console.error("Pemakaian: node scripts/set-password.mjs <email> <sandi-baru-minimal-8-karakter>");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL belum diatur.");
  process.exit(1);
}

const N = 2 ** 15, R = 8, P = 1;
const salt = randomBytes(16);
const hash = await promisify(scrypt)(password, salt, 64, { N, r: R, p: P, maxmem: 128 * N * R * 2 });
const stored = ["scrypt", N, R, P, salt.toString("base64"), hash.toString("base64")].join("$");

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const result = await client.query(
  'UPDATE users SET password_hash = $1, updated_at = now() WHERE email = $2',
  [stored, email.trim().toLowerCase()],
);
await client.end();

if (result.rowCount === 0) {
  console.error("Tidak ada pengguna dengan email itu.");
  process.exit(1);
}
console.log("Kata sandi diperbarui. Sesi login yang sudah ada tetap berlaku sampai kedaluwarsa.");
