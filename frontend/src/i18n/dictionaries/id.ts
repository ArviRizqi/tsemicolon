import { bodyMaxLength, commentMaxLength, maxTags } from "@/lib/limits";

/**
 * Kamus bahasa Indonesia, sekaligus sumber BENTUK kamus: en.ts harus
 * mengikuti tipe `Dictionary` di bawah, jadi kunci yang kurang di salah satu
 * bahasa akan gagal saat type-check.
 */
export const id = {
  siteName: "Tsemicolon",
  meta: {
    title: "Tsemicolon | Komunitas sastra",
    description:
      "Tempat membaca dan menulis puisi, prosa, dan kutipan dari penulis di berbagai bahasa.",
  },
  tagline: "Kata-kata yang tinggal, setelah halaman ditutup.",
  heroText:
    "Puisi, prosa, dan kutipan dari penulis di berbagai bahasa. Membaca bebas; masuk untuk menulis.",
  skipToContent: "Lewati ke konten",

  theme: { toggle: "Ganti tema terang atau gelap" },

  locale: {
    label: "Bahasa antarmuka",
    switchTo: (name: string) => `Ganti bahasa ke ${name}`,
  },

  /** Jenis tulisan. */
  types: { poem: "Puisi", prose: "Prosa", quote: "Kutipan" },
  /** Nama bahasa tulisan, untuk filter dan pilihan di editor. */
  languages: { id: "Indonesia", en: "Inggris" },

  nav: {
    label: "Utama",
    home: "Beranda",
    explore: "Jelajahi",
    discussions: "Diskusi",
    collections: "Koleksi",
  },

  auth: {
    login: "Masuk",
    signup: "Daftar",
    write: "Tulis",
    logout: "Keluar",
    myProfile: "Profil saya",
  },

  authForm: {
    loginTitle: "Masuk",
    loginIntro: "Masuk untuk menulis, menyimpan, dan ikut berdiskusi.",
    signupTitle: "Buat akun",
    signupIntro:
      "Membaca tidak perlu akun. Akun dibutuhkan untuk menulis, menyimpan, dan berdiskusi.",
    email: "Email",
    password: "Kata sandi",
    passwordHint: "Minimal 8 karakter.",
    displayName: "Nama tampilan",
    username: "Nama pengguna",
    usernameHint: "3-20 karakter: huruf kecil, angka, garis bawah.",
    submitLogin: "Masuk",
    submitSignup: "Daftar",
    noAccount: "Belum punya akun?",
    haveAccount: "Sudah punya akun?",
    errorSummary: "Periksa kembali isian berikut:",
    errors: {
      emailInvalid: "Masukkan alamat email yang valid.",
      passwordShort: "Kata sandi minimal 8 karakter.",
      nameRequired: "Nama tampilan wajib diisi.",
      usernameInvalid:
        "Nama pengguna harus 3-20 karakter: huruf kecil, angka, atau garis bawah.",
      emailTaken: "Email ini sudah terdaftar.",
      usernameTaken: "Nama pengguna ini sudah dipakai.",
      invalidCredentials: "Email atau kata sandi salah.",
      accountSuspended: "Akun ini dinonaktifkan. Hubungi kami lewat halaman Kontak bila menurut Anda ini keliru.",
      usernameReserved: "Nama pengguna ini tidak bisa dipakai.",
      rateLimited: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
      serverError: "Terjadi masalah di server. Coba lagi sebentar lagi.",
    },
  },

  feed: {
    typeGroupLabel: "Jenis tulisan",
    languageLabel: "Bahasa tulisan",
    allTypes: "Semua",
    allLanguages: "Semua bahasa",
    empty: "Belum ada tulisan untuk pilihan ini.",
    resultCount: (n: number) => `${n} tulisan ditampilkan`,
    readMore: "Baca selengkapnya",
  },

  actions: {
    echo: "Gema",
    save: "Simpan",
    share: "Bagikan",
    shareCopied: "Tautan disalin",
    comments: (n: number) => (n === 0 ? "Tanggapi" : `${n} tanggapan`),
  },

  reader: {
    back: "Kembali ke beranda",
    follow: "Ikuti",
    following: "Mengikuti",
    tagsLabel: "Tag",
    moreFrom: (name: string) => `Tulisan lain dari ${name}`,
    loading: "Memuat…",
    notFoundTitle: "Tulisan tidak ditemukan",
    notFoundBody:
      "Tulisan ini mungkin sudah dihapus, atau tersimpan di browser lain.",
    backHome: "Ke beranda",
    quoteBy: (name: string) => `Kutipan oleh ${name}`,
  },

  report: {
    button: "Laporkan tulisan",
    title: "Laporkan tulisan ini",
    intro: "Pilih alasannya. Laporan ditinjau secara manual.",
    reasonLegend: "Alasan",
    reasons: {
      plagiarism: "Plagiarisme atau tidak mencantumkan sumber",
      spam: "Spam atau iklan",
      harassment: "Pelecehan atau ujaran kebencian",
      other: "Lainnya",
    },
    noteLabel: "Catatan (opsional)",
    submit: "Kirim laporan",
    cancel: "Batal",
    thanks:
      "Terima kasih, laporanmu tercatat. (Mode demo: tersimpan di browser ini.)",
    loginPrompt: "Masuk untuk melaporkan tulisan.",
  },

  comments: {
    title: "Diskusi",
    loginPrompt: "Masuk untuk ikut berdiskusi tentang tulisan ini.",
    threadTitle: "Balasan",
    threadLoginPrompt: "Masuk untuk membalas topik ini.",
    label: "Tanggapanmu",
    placeholder: "Tulis tanggapan…",
    submit: "Kirim",
    reply: "Balas",
    empty: "Belum ada tanggapan. Jadilah yang pertama.",
    counter: (n: number) => `${n}/${commentMaxLength}`,
  },

  editor: {
    title: "Tulis",
    intro:
      "Puisi, prosa, atau kutipan. Tulisan pendek saja: ini bukan tempat cerpen atau novel.",
    gateTitle: "Masuk untuk menulis",
    gateBody: "Kamu perlu akun untuk menerbitkan tulisan.",
    typeLegend: "Jenis tulisan",
    titleLabel: "Judul",
    bodyLabel: "Isi",
    bodyHints: {
      poem: "Satu baris per baris puisi. Kosongkan satu baris untuk pindah bait.",
      prose: "Pisahkan paragraf dengan satu baris kosong.",
      quote: "Satu kalimat atau paragraf pendek.",
    },
    sourceLabel: "Sumber",
    sourceHint:
      "Tulis penulis aslinya, atau Karya sendiri. Ini membantu mencegah plagiarisme.",
    sourceOwn: "Karya sendiri",
    languageLabel: "Bahasa tulisan",
    tagsLabel: "Tag (opsional)",
    tagsHint: `Pisahkan dengan koma, maksimal ${maxTags}.`,
    tabsLabel: "Mode editor",
    tabWrite: "Tulis",
    tabPreview: "Pratinjau",
    previewEmpty: "Belum ada yang bisa ditampilkan.",
    publish: "Terbitkan",
    errorSummary: "Periksa kembali isian berikut:",
    errors: {
      titleRequired: "Judul wajib diisi.",
      bodyRequired: "Isi tulisan terlalu pendek.",
      bodyTooLong: (max: number) => `Isi tulisan maksimal ${max} karakter.`,
      sourceRequired: "Tulis sumber kutipan, atau Karya sendiri.",
      tagsTooMany: (max: number) => `Maksimal ${max} tag.`,
    },
    counter: (n: number, max: number) => `${n}/${max}`,
  },

  profile: {
    posts: (n: number) => `${n} tulisan`,
    echoes: (n: number) => `${n} Gema`,
    empty: "Belum ada tulisan.",
    notFoundTitle: "Penulis tidak ditemukan",
    notFoundBody:
      "Nama pengguna ini belum terdaftar, atau tersimpan di browser lain.",
  },

  collection: {
    title: "Koleksi",
    intro: "Tulisan yang kamu simpan, dan tulisan yang kamu terbitkan.",
    gateTitle: "Masuk untuk melihat koleksimu",
    gateBody: "Tulisan yang kamu simpan akan terkumpul di sini.",
    tabsLabel: "Bagian koleksi",
    tabSaved: "Disimpan",
    tabMine: "Tulisanku",
    emptySaved:
      "Belum ada tulisan yang disimpan. Tekan Simpan pada tulisan yang ingin kamu baca lagi.",
    emptyMine: "Kamu belum menerbitkan tulisan.",
    writeCta: "Mulai menulis",
  },

  discussions: {
    title: "Diskusi buku",
    intro:
      "Bicarakan buku yang sedang atau sudah kamu baca. Setiap buku punya topiknya sendiri.",
    booksLabel: "Daftar buku",
    topics: (n: number) => `${n} topik`,
    replies: (n: number) => `${n} balasan`,
    allBooks: "Semua buku",
    topicsTitle: "Topik",
    noTopics: "Belum ada topik untuk buku ini. Mulai yang pertama.",
    startTitle: "Mulai topik baru",
    loginPrompt: "Masuk untuk memulai topik.",
    topicTitleLabel: "Judul topik",
    topicBodyLabel: "Isi",
    submitTopic: "Terbitkan topik",
    by: (name: string) => `oleh ${name}`,
    backToBook: (title: string) => `Kembali ke ${title}`,
    errors: {
      titleRequired: "Judul topik wajib diisi.",
      bodyRequired: "Isi topik terlalu pendek.",
    },
    bookNotFoundTitle: "Buku tidak ditemukan",
    bookNotFoundBody: "Buku ini belum ada di daftar diskusi.",
    topicNotFoundTitle: "Topik tidak ditemukan",
    topicNotFoundBody:
      "Topik ini mungkin sudah dihapus, atau tersimpan di browser lain.",
  },

  pagination: {
    label: "Halaman",
    previous: "Sebelumnya",
    next: "Berikutnya",
    goTo: (n: number) => `Ke halaman ${n}`,
    status: (page: number, total: number) => `Halaman ${page} dari ${total}`,
  },

  errors: {
    rateLimited: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.",
    serverError: "Terjadi masalah di server. Coba lagi sebentar lagi.",
    generic: "Terjadi masalah. Coba lagi.",
    loginFirst: "Masuk dulu untuk melanjutkan.",
    notFound: "Data tidak ditemukan.",
  },

  explore: {
    title: "Jelajahi",
    intro: "Cari tulisan berdasarkan kata, penulis, atau tag.",
    searchLabel: "Cari",
    searchPlaceholder: "Judul, isi, penulis, atau tag",
    typeLabel: "Jenis tulisan",
    languageLabel: "Bahasa tulisan",
    sortLabel: "Urutkan",
    sortNewest: "Terbaru",
    sortEchoed: "Paling bergema",
    tagsTitle: "Tag populer",
    activeTag: (tag: string) => `Tag: ${tag}`,
    clearTag: "Hapus tag",
    results: (n: number) => `${n} tulisan ditemukan`,
    empty: "Tidak ada tulisan yang cocok. Coba kata lain atau hapus filter.",
    clearAll: "Hapus semua filter",
  },

  notFound: {
    title: "Halaman tidak ditemukan",
    body: "Alamat ini tidak ada, atau halamannya belum dibuat.",
  },

  sidebar: {
    label: "Panel samping",
    promptTitle: "Prompt pekan ini",
    promptCta: "Ikut menulis",
    discussionsTitle: "Diskusi buku",
    discussionsAll: "Semua",
    replies: (n: number) => `${n} balasan`,
  },

  footer: {
    label: "Footer",
    about: "Tentang",
    guidelines: "Pedoman",
    contact: "Kontak",
  },

  pages: {
    about: {
      title: "Tentang Tsemicolon",
      intro:
        "Tsemicolon adalah tempat untuk membaca dan menulis sastra pendek: puisi, prosa, dan kutipan.",
      sections: [
        {
          heading: "Mengapa ada",
          paragraphs: [
            "Tulisan pendek sering tercecer di media sosial yang tidak dirancang untuk dibaca. Tsemicolon dibuat agar puisi dan prosa pendek punya halaman yang tenang, mudah ditemukan, dan nyaman dibaca di ponsel.",
            "Tempat ini bermula sebagai arsip sastra pribadi, dan kini tumbuh menjadi komunitas penulis dan pembaca dari berbagai bahasa.",
          ],
        },
        {
          heading: "Apa yang ada di sini",
          paragraphs: [
            "Puisi, prosa pendek, dan kutipan. Tidak ada cerpen atau cerita panjang: batas panjang dijaga supaya tempat ini tetap fokus pada sastra pendek.",
            "Selain itu ada diskusi buku, tempat membicarakan bacaan bersama.",
          ],
        },
        {
          heading: "Gema dan Simpan, bukan suka",
          paragraphs: [
            "Tsemicolon sengaja tidak memakai tombol suka. Gema berarti kamu meneruskan sebuah tulisan kepada orang lain. Simpan menaruhnya di koleksi pribadimu.",
            "Keduanya mengukur hal yang berbeda: seberapa jauh sebuah tulisan sampai, dan seberapa dalam ia mengena.",
          ],
        },
      ],
    },
    guidelines: {
      title: "Pedoman",
      intro:
        "Aturan singkat supaya tempat ini tetap nyaman untuk menulis dan membaca.",
      sections: [
        {
          heading: "Tulis karyamu sendiri",
          paragraphs: [
            "Terbitkan hanya tulisan yang kamu buat sendiri. Menyalin karya orang lain dan mengakuinya sebagai milikmu dianggap plagiarisme dan akan dihapus.",
            "Kutipan boleh berasal dari penulis lain, tetapi sumbernya wajib dicantumkan. Bila kutipan itu karyamu, tulis Karya sendiri.",
          ],
        },
        {
          heading: "Batas panjang",
          paragraphs: [
            `Kutipan maksimal ${bodyMaxLength.quote} karakter, puisi ${bodyMaxLength.poem}, dan prosa ${bodyMaxLength.prose} karakter (sekitar 1.500 kata). Cerpen dan cerita panjang tidak diterbitkan di sini.`,
          ],
        },
        {
          heading: "Bersikap baik",
          paragraphs: [
            "Tanggapi tulisannya, bukan orangnya. Pelecehan, ancaman, dan ujaran kebencian tidak diterima, dan tulisan atau tanggapan yang melanggarnya akan dihapus.",
          ],
        },
        {
          heading: "Melapor",
          paragraphs: [
            "Bila menemukan tulisan yang melanggar pedoman, gunakan tombol Laporkan di halaman tulisan itu. Setiap laporan ditinjau secara manual.",
          ],
        },
      ],
    },
    contact: {
      title: "Kontak",
      intro: "Pertanyaan, saran, atau laporan? Hubungi kami.",
      emailLabel: "Email",
      noEmail: "Alamat kontak akan segera tersedia di sini.",
    },
  },
};

export type Dictionary = typeof id;
