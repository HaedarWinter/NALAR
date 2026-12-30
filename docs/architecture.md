# Architecture Specification: NALAR (Nutrisi dan Nalar)

Dokumen ini mendefinisikan arsitektur teknis produksi untuk NALAR sebagai **Offline-First PWA** dengan biaya infrastruktur wajib **$0** (*free tier* penuh).

---

## 1. Stack Resmi (Dilarang Mengganti Tanpa Persetujuan)

| Lapisan | Teknologi | Catatan Free-Tier & Runtime |
|---|---|---|
| **Framework** | **Next.js 16** (App Router, `cacheComponents: true`) | Node 24 LTS, React 19, Vercel Hobby (`$0`) |
| **Styling & UI** | **Tailwind CSS v4** + komponen terstruktur (`Archivo` font) | Token ketat dari `docs/design.md` |
| **Database** | **Neon PostgreSQL** (Serverless) + **Drizzle ORM** | `@neondatabase/serverless` HTTP driver (`$0` Free Tier) |
| **Autentikasi** | **Better Auth** (Email+Password & Google OAuth) | Sesi 30 hari, gerbang `INVITE_CODE` ketat |
| **Validasi** | **Zod v4** | Validasi input request di setiap route & output JSON Gemini |
| **AI Vision/Parsing** | **@google/genai** (Google Gemini BYOK) | Model default `gemini-3.8-flash` / fallback `gemini-3.5-flash-lite` / `gemini-2.5-flash` |
| **Visualisasi Grafik** | **Recharts** | Tren kalori 7/30 hari & tren berat badan 7 hari |
| **PWA & Offline Storage** | **Service Worker** (`public/sw.js`) + **IndexedDB** (`src/lib/offline-db.ts`) | Pencarian makanan lokal `<100ms` & `OutboxMutation` idempoten |
| **Image Compression** | **Browser Canvas WebP (`src/lib/image-compress.ts`)** | Foto asli dibuang; hanya thumbnail WebP `<= 30 KB` |
| **Pengujian** | **Vitest** (domain & server TDD) + **Playwright** (E2E 390px & 1280px) | Wajib lulus sebelum merge/commit |

---

## 2. Arsitektur Lapisan (`Clean Modular Boundaries`)

```text
src/
├── app/                     # Next.js App Router (Server Components default, API route tipis)
│   ├── (public)/ | page.tsx # "/" adaptif: Landing Publik (unauth) / Hari Ini Label Gizi (auth)
│   ├── tentang/             # Halaman publik informasi, arsitektur privasi BYOK & rumus
│   ├── masuk/, daftar/      # Autentikasi & verifikasi INVITE_CODE
│   ├── mulai/               # Onboarding biometrik & target awal
│   ├── catat/, catat/draf/  # Pencarian lokal <100ms, Scan Foto AI, Favorit, konfirmasi Draft
│   ├── riwayat/, berat/, saya/
│   ├── manifest.ts, robots.ts, sitemap.ts
│   └── api/                 # Validasi sesi + Zod -> panggil service
├── domain/                  # Logika murni TANPA I/O (target, 5 slot summary, meal, time, trend, food-search)
├── server/
│   ├── auth.ts              # Better Auth + enforce INVITE_CODE (email & OAuth)
│   ├── crypto.ts            # Enkripsi AES-256-GCM untuk ai_credential
│   ├── db/                  # Neon HTTP Drizzle client & schema.ts
│   ├── repos/               # Query DB wajib filter userId dari sesi (tidak pernah dari body/query)
│   ├── services/            # Orkestrasi bisnis (profile, meal, favorite, weigh-in, suggestion, export)
│   └── ai/                  # Satu-satunya titik integrasi @google/genai + scan_cache + rate limit
├── lib/
│   ├── food-catalog.ts      # Kamus pangan Indonesia terkurasi untuk pencarian <100ms
│   ├── offline-db.ts        # IndexedDB store: catalog, meals, favorites, weighIns, profile, outbox
│   ├── sync-client.ts       # Outbox replay engine & cache hydration
│   └── format.ts            # Pemformatan angka Indonesia (koma desimal, titik ribuan)
└── components/              # Komponen UI murni token Label Gizi
```

### Aturan Ketergantungan
- `src/domain/*` dilarang mengimpor modul React, Next.js, Drizzle, maupun `fetch`/DB. Semua fungsi deterministik menerima tanggal/zona waktu eksplisit.
- `src/app/api/*` wajib:
  1. Memanggil `requireAuthenticatedSession()` (dari Better Auth `headers()`).
  2. Memverifikasi `user.inviteVerified === true` (kecuali endpoint `/api/auth/*`, `/api/auth/invite`, `/api/health`).
  3. Memvalidasi payload dengan **Zod** dan mengembalikan pesan error Bahasa Indonesia tanpa stack trace.
  4. Mengirim `session.user.id` langsung ke layer service/repo.

---

## 3. Keamanan & Privasi Data

1. **Enkripsi API Key BYOK (`src/server/crypto.ts`):**
   - Menggunakan algoritma `aes-256-gcm` dengan `ENCRYPTION_KEY` (32 byte hex/base64 di environment server).
   - Setiap penyimpanan menghasilkan IV acak 12-byte unik (`iv`), menghasilkan `ciphertext` dan `authTag`.
   - `ai_credential` hanya menyimpan `ciphertext`, `iv`, `tag`, `key_last4`, dan `preferred_model`.
   - Endpoint pengaturan hanya mengirim balik `{ hasKey: true, keyLast4: "xxxx", preferredModel }` ke browser; teks kunci utuh tidak pernah keluar dari server.
2. **Invite-Only Gate (`INVITE_CODE`):**
   - **Email/Password Signup (`/daftar`):** `auth.ts` `databaseHooks.user.create.before` mewajibkan `inviteCode` non-kosong dan memverifikasinya dengan `crypto.timingSafeEqual` terhadap `process.env.INVITE_CODE`.
   - **Google OAuth:** User baru via Google dibuat dengan `inviteVerified = false`. Middleware/route guard di `/mulai` dan semua rute privat mengarahkan user `inviteVerified === false` ke form aktivasi kode undangan (`POST /api/auth/invite`) sebelum profil/data dapat dibuat atau dibaca.
3. **Rate Limiting & Cache AI:**
   - Maksimal **30 permintaan scan AI per pengguna per tanggal lokal**.
   - Gambar masuk divalidasi ukuran `<= 4 MB` (MIME `image/jpeg`, `image/png`, `image/webp`).
   - Hash SHA-256 gambar + nama model dicek di `scan_cache` (TTL 24 jam) untuk memangkas biaya kuota free tier pengguna jika foto yang sama di-scan ulang.
   - Pemanggilan `@google/genai` memakai `responseMimeType: "application/json"`, schema terstruktur Zod, `AbortSignal.timeout(30_000)`, serta 1x retry otomatis jika output JSON gagal tervalidasi atau error sementara.

---

## 4. Arsitektur Offline-First & Pencarian `<100ms`

1. **Bootstrap & Hidrasi Lokal (`GET /api/bootstrap`):**
   - Setelah login, klien menarik snapshot ringan (`profile`, `target`, `favorites`, `meals` 30 hari terakhir, `weighIns` 30 hari terakhir) ke IndexedDB.
2. **Pencarian Lokal `<100ms` (`src/domain/food-search.ts`):**
   - Menggabungkan hasil dari: (a) **Favorite** user, (b) riwayat **MealItem** unik user, dan (c) kamus **FoodReference** pangan Indonesia (minimal 75 makanan umum seperti *Nasi Putih*, *Dada Ayam Panggang*, *Tempe Goreng*, *Telur Rebus*, *Tahu Bacem*, *Rendang Sapi*, *Gado-gado*, *Soto Ayam*, *Bakso*, *Susu UHT*, dll.).
   - Pre-normalized tokens (lowercase, tanpa diakritik, skor pencocokan awal kata + frekuensi penggunaan) memastikan pencarian `query` selesai rata-rata `< 5ms` dan jauh di bawah batas `100ms`.
3. **Antrean Mutasi Idempoten (`OutboxMutation`):**
   - Ketika `navigator.onLine === false` atau request gagal karena jaringan terputus:
     - Klien langsung memperbarui state lokal & IndexedDB dengan `clientId = crypto.randomUUID()`.
     - Mutasi disimpan ke object store `outbox`.
     - Saat sinyal pulih (`online` event atau navigasi/manual sync), klien memutar ulang `POST /api/meals`, `DELETE /api/meals/[id]`, dan `POST /api/weigh-ins` berurutan.
     - Server menerapkan `ON CONFLICT (client_id) DO NOTHING` (atau mengembalikan entri existing milik `userId` yang sama) sehingga tidak pernah terjadi duplikasi catatan.
4. **Service Worker (`public/sw.js`):**
   - Strategi **Network-First** untuk dokumen HTML & API (tidak pernah meng-cache respons sensitif di HTTP SW cache secara sembarangan untuk menjaga isolasi sesi user; data aplikasi terisolasi oleh `userId` di IndexedDB dan dibersihkan saat logout).
   - Strategi **Cache-First / Stale-While-Revalidate** untuk aset statis (`/_next/static/*`, `/logo.svg`, `/icon-*.png`, font).

---

## 5. Panduan Deploy Gratis `$0` (Vercel Hobby + Neon Free Tier)

1. **Neon PostgreSQL (Free Tier `$0`):**
   - Buat project di Neon Console -> salin Pooled/Direct Connection String ke `DATABASE_URL`.
   - Jalankan `pnpm db:migrate` untuk menerapkan skema Drizzle.
2. **Environment Variables di Vercel (Project Settings):**
   - `DATABASE_URL`: Connection string Neon (`sslmode=require`).
   - `BETTER_AUTH_SECRET`: String acak >= 32 karakter (`openssl rand -base64 32`).
   - `BETTER_AUTH_URL`: URL produksi Vercel (mis. `https://nalar.vercel.app`).
   - `ENCRYPTION_KEY`: Kunci hex 64 karakter / 32 byte (`openssl rand -hex 32`).
   - `INVITE_CODE`: Kode undangan privat untuk lingkaran pengguna.
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: Opsional dari Google Cloud Console (`Authorized redirect URI`: `<BETTER_AUTH_URL>/api/auth/callback/google`).
3. **Zero Paid Add-ons:**
   - Tidak memerlukan Redis terpisah (rate limit harian dihitung langsung dari tabel `meal` / `scan_log` di Neon), tidak memerlukan S3/Cloudinary (thumbnail `<= 30 KB` disimpan ringkas atau dilepas di client/DB), dan tidak memerlukan server LLM berbayar.
