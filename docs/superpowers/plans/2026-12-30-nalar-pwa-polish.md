# Plan: NALAR Offline-First PWA & Design Polish

**Tanggal:** 2026-12-30  
**Target Infrastruktur:** `$0` Free Tier (Vercel Hobby + Neon PostgreSQL Free + BYOK Gemini Free Tier)

---

## Fase 1 — Dokumentasi, Spesifikasi, Architecture Skill & Design System
- [x] Perbarui `GLOSSARY.md` (5 **Slot Makan** resmi, `MealItem` penuh, `FoodReference`, `OutboxMutation`)
- [x] Perbarui `docs/PRD.md` (Latar belakang, daftar prioritas F1–F9, target performa `<100ms`, batasan offline-first & `$0`, Activity Diagram Mermaid, ERD Mermaid)
- [x] Perbarui `docs/architecture.md`, `docs/feature-map.md`, `docs/design.md`, buat `DESIGN.md`, buat skill `.agents/skills/nalar-architecture/SKILL.md`, perbarui `AGENTS.md`

## Fase 2 — Logo Design, PWA Icon Kit & Animated Logo
- [x] Rancang 3 konsep logo geometris monokrom -> audit (`100/100`) & render PNG via `logo-design` scripts -> pilih Concept A (`Calibrated N`)
- [x] Ekspor paket ikon PWA ke `public/` (`logo.svg`, `icon-192x192.png`, `icon-512x512.png`, `maskable-512.png`, `apple-touch-icon.png`, `favicon.ico` / `src/app/icon.svg`)
- [x] Perbarui `src/app/manifest.ts` dengan ikon PWA instalabel
- [x] Implementasikan `src/components/nalar-logo.tsx` dengan animasi reveal SVG (`<= 0.9s`, patuh `prefers-reduced-motion`)

## Fase 3 — Schema Neon, Keamanan Auth, Domain & AI Backend (TDD)
- [x] Perbarui `package.json`: izinkan build scripts (`esbuild`) via `pnpm-workspace.yaml`; tambahkan `@google/genai` dan `recharts`
- [x] Perbaiki celah keamanan `src/server/auth.ts`: wajib `INVITE_CODE` untuk daftar email, dan tandai `inviteVerified` untuk gerbang OAuth Google
- [x] Perbarui `src/server/db/schema.ts`: `user.inviteVerified`, `profile.slotSplit`, `aiCredential`, `favorite`, `weighIn`, `scanCache`, `scanLog`, `meal.localDate` / `thumbnail` / `aiRaw`, `mealItem` lengkap; terapkan migrasi `0008_wide_newton_destine.sql` ke Neon DB
- [x] TDD `src/server/crypto.ts` (AES-256-GCM)
- [x] TDD `src/domain/summary.ts` (5 slot resmi + custom split total 100% + non-negative remaining)
- [x] TDD `src/domain/trend.ts` (rata-rata timbang 7 hari, <90% asupan gate, cooldown 14 hari, saran +150/-150 kkal)
- [x] TDD `src/domain/food-search.ts` & `src/lib/food-catalog.ts` (68 entri kamus Indonesia, `<100ms` teruji di Vitest)
- [x] TDD `src/server/ai/models.ts` & `src/server/ai/ai.ts` (Zod validation, 1x retry, timeout 30s, kuota 30/hari, SHA-256 `scanCache`)
- [x] Implementasikan semua API route: `/api/auth/invite`, `/api/bootstrap`, `/api/scan`, `/api/meals`, `/api/meals/[id]`, `/api/favorites`, `/api/favorites/[id]`, `/api/weigh-ins`, `/api/targets/suggestion`, `/api/settings/ai-key`, `/api/profile`, `/api/profile/slots`, `/api/export`, `/api/account/delete`

## Fase 4 — Offline-First PWA, Landing Page SEO & Seluruh Layar Aplikasi
- [x] Service Worker `public/sw.js` + `src/components/sw-register.tsx` + `src/lib/offline-db.ts` + `src/lib/sync-client.ts` (IndexedDB + Outbox idempoten)
- [x] Perbaiki `Badge.tsx` (kontras WCAG AA), `Input.tsx` (nol hydration mismatch), `Button.tsx` (tactile press, min 44px), `Nav.tsx` (mobile 5-tab bar + desktop top bar)
- [x] Halaman publik `/` (saat belum login) + `/tentang` + `robots.ts` + `sitemap.ts` + `public/llms.txt` + JSON-LD terstruktur
- [x] Integrasikan `/` (saat login & terverifikasi: **Hari Ini Label Gizi** + `<Suspense>` Next 16), `/mulai` (onboarding + aktivasi invite OAuth), `/catat` (`<100ms` lokal + Favorit + Foto AI kompresi `<=30KB`), `/catat/draf`, `/riwayat` (Recharts 7/30d + `"tidak dicatat"`), `/berat` (input koma + grafik + saran +150/-150), `/saya` (profil, split 5 slot, BYOK key, ekspor CSV, hapus akun)

## Fase 5 — Verifikasi Menyeluruh, Audit & Penutupan
- [x] `pnpm typecheck && pnpm lint && pnpm test && pnpm build` lulus
- [x] Jalankan `pnpm test:e2e` pada `390x844` dan `1280x800` + inspeksi visual tangkapan layar
- [x] Lakukan `ponytail-audit`, `seo-audit`, dan `ai-seo` pass final lalu perbaiki temuan (`buildBootstrapForUser` dedup, `deleteMeal` clientId support, unused `sharp` dihapus, Next 16 `connection()` + `prefetch="force-disabled"`)
