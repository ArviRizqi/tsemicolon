# Deploy: dua project Vercel + Neon

Satu repo GitHub, dua project Vercel. Urutan: database → backend → frontend → sambungkan.

## 1. Database (Neon)
Buat project Neon. Salin dua connection string: **pooled** (host `-pooler`) dan **direct**.
Tambahkan `?sslmode=verify-full` di ujungnya.

## 2. Project backend
Vercel → Add New → Project → pilih repo → **Root Directory: `backend`**. Framework: Other.
Environment Variables:

| Nama | Isi |
|---|---|
| `DATABASE_URL` | Neon pooled |
| `DIRECT_URL` | Neon direct (untuk migrasi) |
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `REVALIDATE_SECRET` | `openssl rand -hex 24` (catat, dipakai juga di frontend) |
| `FRONTEND_URL` | `https://archive.arvrzq.my.id` (domain frontend, tanpa `/` akhir) |
| `ALLOWED_ORIGINS` | sama dengan `FRONTEND_URL` |

Build Command: `npm run vercel-build` (menjalankan `prisma migrate deploy`). Setelah deploy,
`https://<backend>.vercel.app/health` harus menjawab `{"ok":true}`.
Boleh diberi domain sendiri, mis. `api.arvrzq.my.id`.

## 3. Project frontend
Add New → Project → repo yang sama → **Root Directory: `frontend`**. Framework: Next.js.

| Nama | Isi |
|---|---|
| `API_URL` | alamat backend, mis. `https://api.arvrzq.my.id` |
| `REVALIDATE_SECRET` | **sama persis** dengan di backend |
| `NEXT_PUBLIC_SITE_URL` | `https://archive.arvrzq.my.id` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | (opsional) |

Pasang domain `archive.arvrzq.my.id` di project **frontend**.

## 4. Admin pertama
Daftar akun lewat situs, lalu dari komputer Anda:
```bash
cd backend
DATABASE_URL="<Neon direct>" node scripts/make-admin.mjs email@anda.com
```
(atau SQL Editor Neon: `UPDATE users SET role='ADMIN' WHERE email='...';`). Tautan **Admin** muncul di header.

## Catatan
- Mengubah `API_URL` / `AUTH_SECRET` perlu redeploy project terkait.
- Cache halaman publik disegarkan oleh webhook backend → `POST {FRONTEND_URL}/api/revalidate`.
  Bila `REVALIDATE_SECRET` tidak cocok, halaman tetap segar sendiri dalam beberapa menit.
- Rate limit memakai IP dari header Vercel (`x-forwarded-for`). Karena permintaan lewat rewrite frontend,
  yang terbaca adalah IP yang diteruskan Vercel; bila semua pengguna tampak satu IP, hubungi saya untuk menambah header penerus.
- Jangan commit `.env`, `.env.local`, atau `.neon`.
