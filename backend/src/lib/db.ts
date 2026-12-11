import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const globalForDb = globalThis as unknown as { prisma?: PrismaClient };

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL belum diatur (lihat .env.example).");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString, max: process.env.VERCEL ? 3 : 10 }) });
}

/** Dibuat saat pertama dipakai (bukan saat import), supaya /health tetap menjawab walau env belum lengkap. */
export const db: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = (globalForDb.prisma ??= createClient());
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
