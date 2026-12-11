# Tsemicolon

Platform sastra pendek (puisi, prosa, kutipan, diskusi buku). Satu repo, dua aplikasi:

```
tsemicolon/
├─ frontend/   Next.js 16 (UI, SSR/cache, i18n ID/EN)         → deploy ke Vercel
├─ backend/    Hono + Prisma + PostgreSQL (REST API /api/v1)  → deploy ke Vercel (project terpisah)
└─ docker-compose.yml   PostgreSQL lokal untuk pengembangan
```

## Cara kerja

```
Browser ──► frontend (domain situs)
              ├─ halaman/RSC ──fetch──► backend /api/v1/...   (data publik di-cache di frontend)
              └─ /api/v1/* ──rewrite──► backend               (aksi pengguna; cookie tetap satu domain)
backend ──► PostgreSQL (Neon)
backend ──webhook POST /api/revalidate──► frontend            (segarkan cache setelah ada penulisan)
```

- **Login**: backend menerbitkan cookie `tsem_session` (JWT HS256, httpOnly, SameSite=Lax, 30 hari). Peran dan status suspend dicek ke database di setiap permintaan.
- **Tanpa CORS**: browser hanya bicara ke domain frontend; `next.config.ts` meneruskan `/api/v1/*` ke `API_URL`.
- **CSRF**: cookie SameSite=Lax + backend menolak penulisan dari Origin yang tidak ada di `ALLOWED_ORIGINS`.

## Daftar endpoint (`/api/v1`)

| Grup | Endpoint |
|---|---|
| Publik (GET) | `/posts?q&type&lang&tag&sort&page`, `/posts/:slug`, `/tags/popular`, `/authors/:username`, `/authors/:username/posts`, `/comments?target=`, `/prompt?locale=`, `/books`, `/books/:slug`, `/books/:slug/threads`, `/books/:slug/reply-counts`, `/threads/:id` |
| Auth | `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `GET /viewer` |
| Pengguna (login) | `GET /me/saved`, `GET /me/posts`, `POST /posts`, `POST /comments`, `POST /threads`, `POST /posts/:id/echo`, `POST /posts/:id/save`, `POST /posts/:id/report`, `POST /authors/:username/follow` |
| Admin (role ADMIN) | `GET /admin/{overview,reports,posts,users}`, `POST /admin/posts/:id/{hidden,delete}`, `POST /admin/reports/:id/{resolve,takedown}`, `POST /admin/users/:id/{suspended,role}` |

Semua respons aksi berbentuk `{ ok: true, ... }` atau `{ ok: false, code }` (kode galat, diterjemahkan UI).

## Jalankan lokal

```bash
docker compose up -d                       # PostgreSQL

# Backend
cd backend
cp .env.example .env                       # isi DATABASE_URL, DIRECT_URL, AUTH_SECRET, REVALIDATE_SECRET
npm install
npx prisma migrate deploy
npm run db:seed                            # data contoh (opsional)
npm run dev                                # http://localhost:4000

# Frontend (terminal lain)
cd frontend
cp .env.example .env.local                 # API_URL=http://localhost:4000, REVALIDATE_SECRET sama
npm install
npm run dev                                # http://localhost:3000
```

Admin pertama: daftar lewat situs, lalu `cd backend && node scripts/make-admin.mjs email@anda.com`.
Reset sandi: `node scripts/set-password.mjs email sandi-baru`.

## Deploy (Vercel + Neon): lihat [TUTORIAL-DEPLOY.md](TUTORIAL-DEPLOY.md)
