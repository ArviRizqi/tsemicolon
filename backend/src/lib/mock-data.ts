import type { Author, Book, Comment, Lang, Post, Thread } from "./types";

/**
 * DATA CONTOH. Seluruh isi (tulisan, nama penulis, bio, tanggapan, angka)
 * karangan untuk keperluan desain. Ganti dengan pemanggilan API/database di
 * lib/data.ts.
 */

const maya: Author = {
  id: "u1",
  username: "mayalarasati",
  displayName: "Maya Larasati",
  bio: "Menulis puisi pendek tentang hujan, rumah, dan hal-hal yang tak sempat diucapkan.",
};
const noor: Author = {
  id: "u2",
  username: "noorhamid",
  displayName: "Noor Hamid",
  bio: "Pengumpul kalimat pendek.",
};
const idris: Author = {
  id: "u3",
  username: "idriscalder",
  displayName: "Idris Calder",
  bio: "Writes quiet poems about ordinary rooms.",
};
const sekar: Author = {
  id: "u4",
  username: "sekarayu",
  displayName: "Sekar Ayu",
  bio: "Prosa pendek, kebanyakan tentang perjalanan dan menunggu.",
};
const june: Author = {
  id: "u5",
  username: "junewhitfield",
  displayName: "June Whitfield",
};

export const authors: Author[] = [maya, noor, idris, sekar, june];

export const posts: Post[] = [
  {
    id: "p1",
    slug: "hujan-di-ujung-januari",
    type: "poem",
    lang: "id",
    title: "Hujan di Ujung Januari",
    body: `Hujan menulis ulang
nama-nama yang kita lupa,
di kaca jendela yang berembun
ada satu kata
yang tak selesai.

Kupikir kau akan datang
sebelum reda.
Ternyata reda
yang datang lebih dulu.`,
    author: maya,
    publishedAt: "2026-11-11T09:30:00Z",
    echoCount: 128,
    commentCount: 2,
    tags: ["hujan", "kehilangan", "januari"],
  },
  {
    id: "p2",
    slug: "tidak-semua-yang-hilang",
    type: "quote",
    lang: "id",
    body: "Tidak semua yang hilang perlu dicari; sebagian cukup dikenang dengan baik.",
    sourceNote: "Karya sendiri",
    author: noor,
    publishedAt: "2026-11-11T06:10:00Z",
    echoCount: 41,
    commentCount: 0,
    tags: ["kenangan"],
  },
  {
    id: "p3",
    slug: "inventory-of-quiet",
    type: "poem",
    lang: "en",
    title: "Inventory of Quiet",
    body: `Three cups, one unwashed.
A window that keeps the afternoon
longer than it should.
The radio says nothing
in a way I have learned to love.`,
    author: idris,
    publishedAt: "2026-11-10T14:00:00Z",
    echoCount: 77,
    commentCount: 1,
    tags: ["quiet", "home"],
  },
  {
    id: "p4",
    slug: "catatan-stasiun",
    type: "prose",
    lang: "id",
    title: "Catatan Stasiun",
    body: `Di peron yang hampir kosong, seorang perempuan menghitung koin untuk tiket yang tak akan ia pakai. Kereta datang, dan ia memilih tinggal. Kadang keberangkatan paling jujur adalah yang tidak jadi dilakukan.

Pengumuman berulang di pengeras suara, tapi tak ada yang benar-benar mendengarkan. Ia duduk di bangku besi yang dingin, menunggu kereta berikutnya yang juga tak akan ia naiki.`,
    author: sekar,
    publishedAt: "2026-11-10T08:20:00Z",
    echoCount: 58,
    commentCount: 1,
    tags: ["stasiun", "perjalanan"],
  },
  {
    id: "p5",
    slug: "a-quiet-room",
    type: "quote",
    lang: "en",
    body: "A quiet room is not empty; it is only listening.",
    sourceNote: "Original work",
    author: june,
    publishedAt: "2026-11-09T19:45:00Z",
    echoCount: 33,
    commentCount: 0,
    tags: ["quiet"],
  },
  {
    id: "p6",
    slug: "surat-yang-tak-dikirim",
    type: "poem",
    lang: "id",
    title: "Surat yang Tak Dikirim",
    body: `Kutulis namamu di ujung kertas,
lalu kulipat jadi perahu kecil.
Biar sungai yang memutuskan
siapa kita sekarang.`,
    author: maya,
    publishedAt: "2026-11-08T11:05:00Z",
    echoCount: 95,
    commentCount: 0,
    tags: ["surat", "sungai"],
  },
];

export const comments: Comment[] = [
  {
    id: "c1",
    postId: "p1",
    authorName: "Idris Calder",
    authorUsername: "idriscalder",
    body: "Dua baris terakhirnya pelan, tapi sampai. Saya membacanya tiga kali.",
    createdAt: "2026-11-11T10:15:00Z",
  },
  {
    id: "c2",
    postId: "p1",
    authorName: "Sekar Ayu",
    authorUsername: "sekarayu",
    body: "Menurut saya bait kedua bisa diberi ruang lebih panjang. Tapi justru kependekannya terasa seperti hujan yang berhenti tiba-tiba.",
    createdAt: "2026-11-11T10:40:00Z",
  },
  {
    id: "c3",
    postId: "p3",
    authorName: "Maya Larasati",
    authorUsername: "mayalarasati",
    body: "The radio saying nothing in a way you have learned to love: that line stayed with me.",
    createdAt: "2026-11-10T16:30:00Z",
  },
  {
    id: "c4",
    postId: "p4",
    authorName: "Noor Hamid",
    authorUsername: "noorhamid",
    body: "Kalimat tentang keberangkatan yang tidak jadi itu terasa jujur sekali.",
    createdAt: "2026-11-10T12:05:00Z",
  },
  {
    id: "tc1",
    postId: "thread:t1",
    authorName: "Maya Larasati",
    authorUsername: "mayalarasati",
    body: "Bagi saya bagian ketika keluarga menunggu di meja makan. Tidak ada yang terjadi, tapi sesaknya terasa.",
    createdAt: "2026-11-09T09:00:00Z",
  },
  {
    id: "tc2",
    postId: "thread:t1",
    authorName: "Noor Hamid",
    authorUsername: "noorhamid",
    body: "Setuju. Saya harus berhenti membaca di tengah bab itu dan baru lanjut besok paginya.",
    createdAt: "2026-11-09T13:30:00Z",
  },
  {
    id: "tc3",
    postId: "thread:t2",
    authorName: "Sekar Ayu",
    authorUsername: "sekarayu",
    body: "Pembagian itu membuat yang hilang tetap terdengar, bukan hanya diceritakan orang lain.",
    createdAt: "2026-11-10T08:10:00Z",
  },
  {
    id: "tc4",
    postId: "thread:t3",
    authorName: "June Whitfield",
    authorUsername: "junewhitfield",
    body: "I'd say he is honest about everything except himself. The gaps are where the truth sits.",
    createdAt: "2026-11-08T17:20:00Z",
  },
  {
    id: "tc5",
    postId: "thread:t3",
    authorName: "Idris Calder",
    authorUsername: "idriscalder",
    body: "That is a better way to put it than mine. Unreliable about feelings, reliable about facts.",
    createdAt: "2026-11-08T19:05:00Z",
  },
  {
    id: "tc6",
    postId: "thread:t4",
    authorName: "Idris Calder",
    authorUsername: "idriscalder",
    body: "The dinner scene on the final evening says more in what is not said than most whole chapters.",
    createdAt: "2026-11-09T11:45:00Z",
  },
  {
    id: "tc7",
    postId: "thread:t5",
    authorName: "June Whitfield",
    authorUsername: "junewhitfield",
    body: "Reading it aloud helped me. The sentences start to feel like walking through the city.",
    createdAt: "2026-11-10T10:00:00Z",
  },
];

/** Prompt pekan ini, per bahasa antarmuka. */
export const weeklyPromptText: { id: string; text: Record<Lang, string> } = {
  id: "w1",
  text: {
    id: "Tulis tentang sesuatu yang kamu simpan terlalu lama.",
    en: "Write about something you have kept for too long.",
  },
};

export const books: Book[] = [
  {
    id: "b1",
    slug: "laut-bercerita",
    title: "Laut Bercerita",
    author: "Leila S. Chudori",
    blurb: {
      id: "Novel tentang sekelompok aktivis mahasiswa pada akhir 1990-an dan keluarga yang menunggu kabar mereka.",
      en: "A novel about a group of student activists in the late 1990s and the families who wait for news of them.",
    },
  },
  {
    id: "b2",
    slug: "the-remains-of-the-day",
    title: "The Remains of the Day",
    author: "Kazuo Ishiguro",
    blurb: {
      id: "Novel tentang seorang kepala pelayan yang menengok kembali pengabdiannya dan hal-hal yang tak pernah ia ucapkan.",
      en: "A novel about a butler looking back on his years of service and the things he never said.",
    },
  },
  {
    id: "b3",
    slug: "mrs-dalloway",
    title: "Mrs Dalloway",
    author: "Virginia Woolf",
    blurb: {
      id: "Satu hari di London pascaperang, dituturkan lewat arus pikiran Clarissa Dalloway dan orang-orang di sekitarnya.",
      en: "A single day in post-war London, told through the stream of thought of Clarissa Dalloway and the people around her.",
    },
  },
];

export const threads: Thread[] = [
  {
    id: "t1",
    bookSlug: "laut-bercerita",
    lang: "id",
    title: "Bagian yang paling sulit dibaca",
    body: "Bagian mana dari buku ini yang paling sulit kamu baca, dan kenapa?",
    authorName: "Sekar Ayu",
    authorUsername: "sekarayu",
    createdAt: "2026-11-09T07:30:00Z",
  },
  {
    id: "t2",
    bookSlug: "laut-bercerita",
    lang: "id",
    title: "Cara buku ini membagi dua suara",
    body: "Novel ini dibagi antara suara yang hilang dan suara keluarga yang menunggu. Bagaimana kalian membaca pembagian itu?",
    authorName: "Maya Larasati",
    authorUsername: "mayalarasati",
    createdAt: "2026-11-10T06:45:00Z",
  },
  {
    id: "t3",
    bookSlug: "the-remains-of-the-day",
    lang: "en",
    title: "Is Stevens an unreliable narrator?",
    body: "He tells us everything so carefully, and yet so much seems to be missing. How do you read his narration?",
    authorName: "Idris Calder",
    authorUsername: "idriscalder",
    createdAt: "2026-11-08T15:00:00Z",
  },
  {
    id: "t4",
    bookSlug: "the-remains-of-the-day",
    lang: "en",
    title: "The role of the unsaid",
    body: "So much of the book happens in what the characters do not say to each other. Which silence stayed with you?",
    authorName: "June Whitfield",
    authorUsername: "junewhitfield",
    createdAt: "2026-11-09T09:20:00Z",
  },
  {
    id: "t5",
    bookSlug: "mrs-dalloway",
    lang: "en",
    title: "Reading stream of consciousness for the first time",
    body: "I found the first twenty pages hard and then something clicked. Did anyone else have that experience?",
    authorName: "Noor Hamid",
    authorUsername: "noorhamid",
    createdAt: "2026-11-10T08:00:00Z",
  },
];
