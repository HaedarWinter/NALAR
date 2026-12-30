<div align="center">

# NALAR — Nutrisi dan Nalar

**Kenali pola makanmu. Mulai dari hal sederhana.**  
PWA pencatat makanan Indonesia, kalkulator target kalori & makro otomatis, serta pemantau progres berat badan berbasis data dengan arsitektur **$0**.

<p>
  <img src="https://img.shields.io/badge/Next.js-16.5-181A22?style=flat-square&logo=nextdotjs" alt="Next.js 16.5" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript Strict" />
  <img src="https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=flat-square&logo=postgresql&logoColor=181A22" alt="Neon PostgreSQL" />
  <img src="https://img.shields.io/badge/Tests-57%20Unit%20%2B%203%20E2E-3F831B?style=flat-square" alt="Tests Passing" />
  <img src="https://img.shields.io/badge/Deploy-Vercel%20Hobby%20%240-6351E2?style=flat-square&logo=vercel" alt="Vercel Hobby $0" />
</p>

[Ringkasan](#-ringkasan-masalah--tujuan) · [Demo 1-Klik](#-coba-langsung-1-click-demo-account-sandbox) · [Galeri Layar](#-galeri-tampilan-390px--1024px--1280px) · [Arsitektur](#-arsitektur--keputusan-teknis-utama) · [Video 3D](#-video-peluncuran-3d-nalar-studio-video) · [Jalankan Lokal](#-cara-menjalankan-lokal) · [Deploy Gratis](#-deploy-gratis-ke-vercel--neon)

<br />

<img src="docs/screenshots/landing-1280.png" alt="Pratinjau Landing Page NALAR" width="100%" />

</div>

---

## Ringkasan Masalah & Tujuan

Sebagian besar aplikasi pelacak kalori membebani pengguna pemula dengan database makanan barat, langganan berbayar, grafik rumit, serta kegagalan total saat sinyal internet gym melemah.

**NALAR** dirancang dengan tiga prinsip utama:
1. **Ramah Pemula & Kontekstual Indonesia:** Lima waktu makan realistis (*Sarapan*, *Camilan pagi*, *Makan siang*, *Camilan sore*, *Makan malam*), dukungan timbangan desimal koma Indonesia (`55,4 kg`), pencarian makanan Indonesia offline-first instan, serta [Panduan Pemula](src/app/panduan/page.tsx).
2. **Arsitektur `$0` Berkelanjutan (BYOK + Free-Tier Ready):** Hosting gratis di **Vercel Hobby** + **Neon Serverless PostgreSQL**, serta pemindaian foto piring makan dengan API key Google Gemini milik pengguna sendiri (terenkripsi **AES-256-GCM** di server, tanpa biaya backend AI terpusat).
3. **Tangguh di Lapangan:** Antrean mutasi & snapshot offline di IndexedDB sehingga pencatatan makan dan timbang tetap tersimpan saat sinyal hilang dan tersinkronisasi otomatis saat kembali online.

---

## Coba Langsung: 1-Click Demo Account Sandbox

Pengunjung portofolio dapat mencoba seluruh alur aplikasi tanpa kode undangan melalui tombol **"Coba Akun Demo (Tanpa Kode)"** pada halaman utama (`/`) maupun `/masuk`:
- **Auto-seed idempoten 14 hari:** Akun `nalar.demo@example.com` otomatis terisi profil, target `2.670 kkal` (`Naik berat`), menu favorit 1-ketuk, catatan makanan Indonesia 12 dari 14 hari (menyisakan jeda realistis `"tidak dicatat"`), dan timbangan pagi untuk memicu evaluasi mingguan.
- **Interaktif + Reset 1-klik:** Pencatatan makan baru, edit/urungkan (Undo), dan catat timbang bekerja langsung ke PostgreSQL, lengkap dengan bar **Mode Demo** dan tombol **Reset Data Demo** (`POST /api/auth/demo/reset`).
- **Guardrail Sandbox HTTP 403:** Penghapusan akun (`/api/account/delete`), perubahan kunci Gemini (`/api/settings/ai-key`), dan ubah kata sandi (`/api/auth/change-password`) dikunci secara eksplisit di server maupun UI demi keamanan demo bersama.

| Desktop Workspace (`1280px`) | Mobile PWA (`390px`) |
|---|---|
| ![Dasbor Demo 1280px](docs/screenshots/demo-hari-ini-1280.png) | ![Dasbor Demo 390px](docs/screenshots/demo-hari-ini-390.png) |

---

## Galeri Tampilan (`390px` · `1024px` · `1280px`)

| Tablet Studio (`1024px`) | Riwayat Asupan (`7` & `30` Hari) |
|---|---|
| ![Dasbor Demo 1024px](docs/screenshots/demo-hari-ini-1024.png) | ![Riwayat Asupan](docs/screenshots/riwayat-1280.png) |

<details>
<summary><strong>Buka Galeri Layar Lainnya (Landing Mobile & Tablet, Berat Badan, Pengaturan Saya, Panduan Pemula)</strong></summary>
<br />

| Halaman | Pratinjau |
|---|---|
| **Berat Badan & Saran Mingguan (`1280px`)** | ![Berat & Saran Target](docs/screenshots/berat-1280.png) |
| **Pengaturan Profil, Slot, Gemini & Mode Demo (`1280px`)** | ![Pengaturan Saya Demo](docs/screenshots/saya-demo-1280.png) |
| **Panduan Pemula Bahasa Sehari-hari (`1280px`)** | ![Panduan Pemula](docs/screenshots/panduan-1280.png) |

| Landing Tablet (`1024px`) | Landing Mobile (`390px`) |
|---|---|
| ![Landing 1024px](docs/screenshots/landing-1024.png) | ![Landing 390px](docs/screenshots/landing-390.png) |

</details>

---

## Arsitektur & Keputusan Teknis Utama

| Area | Implementasi & Alasan Teknis | File Kunci |
|---|---|---|
| **Runtime & Caching** | Next.js 16.5 App Router, Node.js Fluid Compute, Cache Components (`use cache`), Partial Prefetching, & `proxy.ts` optimistic cookie check | [next.config.ts](next.config.ts), [src/proxy.ts](src/proxy.ts), [src/server/load-bootstrap.ts](src/server/load-bootstrap.ts) |
| **Database & Atomicity** | PostgreSQL (Neon HTTP) + Drizzle ORM dengan `db.batch()` atomik saat menyimpan meal, item, profil, target, dan reset demo | [src/server/db/schema.ts](src/server/db/schema.ts), [src/server/repos/meal.ts](src/server/repos/meal.ts) |
| **Autentikasi & Privasi** | Better Auth 1.7 + `nextCookies()`, `allowedHosts` dinamis (`*.vercel.app`), gerbang `INVITE_CODE` timing-safe, OAuth Google kondisional, & ubah password dalam sesi (`revokeOtherSessions`) | [src/server/auth.ts](src/server/auth.ts), [src/server/auth-validation.ts](src/server/auth-validation.ts) |
| **Keamanan Foto AI & Ekspor** | Kompresi thumbnail sisi klien (`<= 2,4 MB`, di bawah limit body Vercel 4,5 MB), skema output terstruktur `@google/genai` (`responseJsonSchema`), enkripsi kunci AES-256-GCM, & CSV export ber-UTF-8 BOM bebas formula injection | [src/lib/image-compress.ts](src/lib/image-compress.ts), [src/server/ai/ai.ts](src/server/ai/ai.ts), [src/server/services/export-format.ts](src/server/services/export-format.ts) |
| **Offline & Ketahanan UX** | Pencarian katalog lokal, IndexedDB cache + outbox auto-flush lintas semua halaman via `AppShell`, batas error/404 berbahasa Indonesia, & skala tipografi fluida (`clamp()`) teruji 360px–1280px | [src/lib/offline-db.ts](src/lib/offline-db.ts), [src/components/Nav.tsx](src/components/Nav.tsx), [src/app/globals.css](src/app/globals.css) |

<details>
<summary><strong>Lihat Diagram Alur Offline-First & Keputusan Arsitektur (ADR)</strong></summary>

```mermaid
flowchart LR
  User["Aksi User (Catat / Timbang)"] --> Online{"Online?"}
  Online -- Ya --> API["Route Handler + Zod"]
  API --> Batch["Neon DB db.batch()"]
  Batch --> Cache["revalidateTag() + IndexedDB Snapshot"]
  Online -- Tidak --> Outbox["Simpan ke IndexedDB Outbox"]
  Outbox --> Badge["Badge Pending Sync di AppShell"]
  Badge -. "Saat sinyal kembali" .-> Flush["flushOutbox() -> POST /api/*"]
```

- [ADR 0001: Shared Demo Account Sandbox](docs/adr/0001-shared-demo-sandbox.md)
- [ADR 0002: No-SMTP In-Session Password Policy](docs/adr/0002-no-smtp-password-policy.md)
- [Spesifikasi Sistem Desain (DESIGN.md)](DESIGN.md) & [Panduan Desain (docs/design.md)](docs/design.md)

</details>

---

## Struktur Proyek

```text
├── src/
│   ├── domain/          # Logika murni bebas I/O (Mifflin-St Jeor target, tren berat 7h, pencarian lokal)
│   ├── server/
│   │   ├── ai/          # Integrasi Gemini & validasi JSON schema (terisolasi dari klien)
│   │   ├── repos/       # Query database Drizzle terfilter userId sesi
│   │   ├── services/    # Aturan profil, export aman, auto-seed & reset demo
│   │   └── auth.ts      # Konfigurasi Better Auth + hooks keamanan
│   ├── lib/             # IndexedDB offline store, kompresi foto, format lokal, url resolver
│   ├── components/      # Komponen UI Studio Bento, Nav/AppShell & grafik Recharts
│   └── app/             # App Router halaman tipis & route handler tervalidasi Zod
└── nalar-studio-video/  # Proyek terpisah Remotion + Three.js untuk video promo SaaS 3D
```

---

## Video Peluncuran 3D (`nalar-studio-video`)

Proyek video promo terpisah berbasis **Remotion 4.0.552 + Three.js (`@remotion/three`) + Tailwind v4** berada di [`nalar-studio-video/`](nalar-studio-video/README.md) dengan komposisi `NalarLaunch3D` (16:9), `NalarLaunchVertical` (9:16), dan `NalarLogoSting`.

<details>
<summary><strong>Perintah Studio & Render Video</strong></summary>

```bash
cd nalar-studio-video
pnpm install
pnpm studio            # Buka preview interaktif Remotion Studio
pnpm render            # Render 1080p MP4 -> out/nalar-launch-3d.mp4
pnpm render:vertical   # Render 9:16 Reels MP4 -> out/nalar-launch-vertical.mp4
pnpm render:logo       # Render intro logo Twin-Leaf -> out/nalar-logo-sting.mp4
```

</details>

---

## Cara Menjalankan Lokal

### Prasyarat
- **Node.js 24** dan **pnpm 12+**
- Database PostgreSQL (**Neon** disarankan, gratis)

### Langkah Instalasi

```bash
pnpm install
cp .env.example .env.local
```

<details>
<summary><strong>Daftar Environment Variables (.env.local)</strong></summary>

| Variabel | Wajib | Keterangan |
|---|---|---|
| `DATABASE_URL` | Ya | Connection string PostgreSQL Neon (`?sslmode=require`) |
| `BETTER_AUTH_SECRET` | Ya | String acak minimal 32 karakter |
| `BETTER_AUTH_URL` | Ya | URL aplikasi (misal `http://localhost:3000`) |
| `ENCRYPTION_KEY` | Ya | 64 karakter hex (32 byte) untuk enkripsi AES-256-GCM |
| `INVITE_CODE` | Ya | Kode undangan pendaftaran akun pribadi |
| `GOOGLE_CLIENT_ID` & `SECRET` | Opsional | OAuth Google (tombol otomatis tersembunyi jika kosong) |

</details>

Jalankan migrasi dan server pengembangan:

```bash
pnpm db:migrate
pnpm dev
```

Buka `http://localhost:3000` dan klik **Coba Akun Demo (Tanpa Kode)** atau daftar akun dengan `INVITE_CODE`.

---

## Verifikasi Kualitas & Otomatisasi CI

Proyek ini memisahkan unit test bebas-jaringan (`pnpm test:unit`) dari suite integrasi PostgreSQL (`pnpm test`) dan browser E2E (`pnpm test:e2e`):

```bash
pnpm typecheck      # TypeScript strict check
pnpm lint           # ESLint (Next.js core web vitals + TS)
pnpm test:unit      # 11 file test domain, kripto, validasi & policy (51 tests)
pnpm test           # Seluruh 13 file Vitest termasuk Neon DB atomicity & demo seed (57 tests)
pnpm build          # Production build Next.js 16 (33/33 route)
pnpm test:e2e       # Playwright Chromium: SEO, alur 2.690 kkal, 360px-1280px, demo sandbox, HTTP 403 & 404
```

Workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) menjalankan `typecheck`, `lint`, `test:unit`, dan `build` secara otomatis di setiap push dan pull request ke `main` & `feat/**`.

---

## Deploy Gratis ke Vercel + Neon

Jalankan wizard interaktif untuk menyiapkan secret acak, migrasi Neon PostgreSQL, upload environment variable Vercel Hobby, dan verifikasi `/api/health`:

```bash
./scripts/wizard-deploy.sh
```
