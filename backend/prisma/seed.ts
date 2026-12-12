/**
 * Mengisi database dengan data contoh dari src/lib/mock-data.ts (backend).
 * Aman dijalankan berulang (upsert). Akun contoh TIDAK punya kata sandi,
 * jadi tidak bisa dipakai masuk; hapus saat produksi bila tidak diperlukan.
 *
 * Jalankan: npm run db:seed
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { authors, books, comments, posts, threads, weeklyPromptText } from "../src/lib/mock-data";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL belum diatur.");
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const userIdByUsername = new Map<string, string>();
  for (const a of authors) {
    userIdByUsername.set(a.username, a.id);
    await prisma.user.upsert({
      where: { id: a.id },
      update: { displayName: a.displayName, bio: a.bio ?? null },
      create: {
        id: a.id,
        username: a.username,
        displayName: a.displayName,
        // .invalid dijamin tidak pernah ada, jadi tidak mungkin mengirim email ke orang sungguhan.
        email: `${a.username}@example.invalid`,
        bio: a.bio ?? null,
      },
    });
  }
  const uid = (username: string) => {
    const id = userIdByUsername.get(username);
    if (!id) throw new Error(`Penulis contoh tidak ditemukan: ${username}`);
    return id;
  };

  for (const p of posts) {
    const data = {
      slug: p.slug,
      type: p.type,
      lang: p.lang,
      title: p.title ?? null,
      body: p.body,
      sourceNote: p.sourceNote ?? null,
      tags: p.tags,
      authorId: p.author.id,
      publishedAt: new Date(p.publishedAt),
    };
    await prisma.post.upsert({ where: { id: p.id }, update: data, create: { id: p.id, ...data } });
  }

  const bookIdBySlug = new Map<string, string>();
  for (const b of books) {
    bookIdBySlug.set(b.slug, b.id);
    const data = { slug: b.slug, title: b.title, author: b.author, blurb: b.blurb };
    await prisma.book.upsert({ where: { id: b.id }, update: data, create: { id: b.id, ...data } });
  }

  for (const t of threads) {
    const bookId = bookIdBySlug.get(t.bookSlug);
    if (!bookId) throw new Error(`Buku tidak ditemukan: ${t.bookSlug}`);
    const data = {
      bookId,
      lang: t.lang,
      title: t.title,
      body: t.body,
      authorId: uid(t.authorUsername),
      createdAt: new Date(t.createdAt),
    };
    await prisma.thread.upsert({ where: { id: t.id }, update: data, create: { id: t.id, ...data } });
  }

  for (const c of comments) {
    const threadId = c.postId.startsWith("thread:") ? c.postId.slice("thread:".length) : null;
    const data = {
      body: c.body,
      authorId: uid(c.authorUsername),
      postId: threadId ? null : c.postId,
      threadId,
      createdAt: new Date(c.createdAt),
    };
    await prisma.comment.upsert({ where: { id: c.id }, update: data, create: { id: c.id, ...data } });
  }

  await prisma.weeklyPrompt.upsert({
    where: { id: weeklyPromptText.id },
    update: { text: weeklyPromptText.text },
    create: { id: weeklyPromptText.id, text: weeklyPromptText.text },
  });

  const counts = await Promise.all([
    prisma.user.count(),
    prisma.post.count(),
    prisma.book.count(),
    prisma.thread.count(),
    prisma.comment.count(),
  ]);
  console.log(
    `Seed selesai: ${counts[0]} pengguna, ${counts[1]} tulisan, ${counts[2]} buku, ${counts[3]} topik, ${counts[4]} komentar.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
