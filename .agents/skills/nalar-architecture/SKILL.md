---
name: nalar-architecture
description: Arsitektur, batas lapisan modul, skema Neon Drizzle, kontrak offline-first IndexedDB, dan invariant keamanan NALAR. Baca sebelum mengubah schema DB, API route, logika domain, auth, atau integrasi AI Gemini.
---

# NALAR Architecture Reference

Peta batas teknis repo ini agar setiap perubahan selaras dengan spesifikasi [$0 Free Tier Offline-First PWA](../../../docs/architecture.md) dan kamus domain di [`GLOSSARY.md`](../../../GLOSSARY.md).

## Batas Ketergantungan Lapisan

1. **`src/domain/` (Pure Domain Logic)**
   - Nol I/O, nol import React/Next/Drizzle/`process.env`.
   - Tanggal lokal (`YYYY-MM-DD`) dan zona waktu IANA dilewatkan eksplisit sebagai argumen.
   - Wajib TDD: tulis unit test gagal di `*.test.ts` sebelum implementasi.
2. **`src/server/repos/` & `src/server/services/` (Data & Use-Case Layer)**
   - Driver database: `@neondatabase/serverless` (HTTP mode, kompatibel Neon Free Tier & Vercel Serverless).
   - **Invariant Isolasi User:** Setiap query baca/tulis/hapus milik pengguna WAJIB memfilter `eq(table.userId, userId)` dari sesi Better Auth terverifikasi, bukan dari parameter request.
3. **`src/app/api/` (Thin Route Handlers)**
   - Urutan tetap: `requireVerifiedSession()` -> `schema.safeParse(body)` (Zod) -> panggil service -> tangkap error jadi pesan Bahasa Indonesia ringkas tanpa stack trace.
4. **`src/server/ai/` (Isolated Gemini BYOK Boundary)**
   - Satu-satunya lokasi impor `@google/genai`.
   - API key didekripsi sesaat sebelum request via `src/server/crypto.ts` (AES-256-GCM + `ENCRYPTION_KEY`), tidak pernah di-log atau dikirim kembali ke browser.
   - Wajib cek: kuota 30 scan/hari, gambar `<= 4 MB`, `scan_cache` hash SHA-256, `AbortSignal.timeout(30_000)`, validasi output Zod (+ maks 1x retry), serta aturan keras: **Draft AI tidak pernah disimpan ke tabel `meal` sebelum konfirmasi eksplisit pengguna**.

## Keamanan Autentikasi & Undangan (`INVITE_CODE`)

- Pendaftaran email (`/daftar`) WAJIB memvalidasi `INVITE_CODE` dengan perbandingan waktu-konstan (`timingSafeEqual`).
- Login OAuth Google untuk pengguna baru menandai `user.inviteVerified = false`; pengguna ditahan di gerbang verifikasi kode undangan (`POST /api/auth/invite`) sebelum profil, target, atau data meal dapat dibuat/diakses.

## Kontrak Offline-First & Pencarian `<100ms`

- Pencarian makanan (`src/domain/food-search.ts`) menargetkan `< 100 ms` menggunakan indeks token lokal gabungan `Favorite` + riwayat `MealItem` + kamus `FoodReference` Indonesia (`src/lib/food-catalog.ts`).
- Penulisan `Meal` dan `WeighIn` dari browser menyertakan `clientId` UUID. Saat luring, mutasi disimpan di IndexedDB (`src/lib/offline-db.ts`) ke object store `outbox` dan diputar ulang idempoten ke server (`ON CONFLICT (client_id) DO NOTHING`) begitu koneksi kembali.
- Foto asli tidak pernah diunggah untuk disimpan; klien mengompresi pratinjau menjadi thumbnail WebP `<= 30 KB` dan server menolak payload thumbnail di atas batas.

## Checklist Sebelum Menyatakan Perubahan Arsitektur Selesai

- Istilah baru sudah sesuai atau tercatat di `GLOSSARY.md`.
- Skema `src/server/db/schema.ts` cocok dengan migrasi di `drizzle/` (`pnpm db:generate` / `pnpm db:migrate`).
- Komponen halaman RSC yang membaca `headers()` / `cookies()` dibungkus `<Suspense>` sesuai mode `cacheComponents: true` di Next.js 16.
- `pnpm typecheck && pnpm lint && pnpm test && pnpm build` lulus tanpa error.
