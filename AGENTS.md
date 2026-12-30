# AGENTS.md — NALAR (Nutrisi dan Nalar)

> Know what you consume. Understand your nutrition. Build better habits.

PWA untuk mencatat makanan lewat foto, menghitung target kalori bulking dari data tubuh, dan memantau progres. Dipakai pemilik dan teman gym. BYOK: tiap orang memakai API key Gemini sendiri.

Stack: Next.js 16 (App Router), TypeScript strict, Tailwind v4, PostgreSQL (Neon), Drizzle, Better Auth, Zod, Vercel, Node 24.
`CLAUDE.md` mengimpor file ini. File ini satu-satunya sumber aturan agent.

## Perintah
- Install: `pnpm install`
- Dev: `pnpm dev`
- Cek wajib: `pnpm typecheck && pnpm lint && pnpm test && pnpm build`
- E2E: `pnpm test:e2e`
- Migrasi: `pnpm db:generate` lalu `pnpm db:migrate`

(Script-script ini dibuat di Task 1 pada rencana.)

## Struktur
- `src/app/` halaman dan route handler (tipis: validasi, panggil service)
- `src/domain/` logika murni tanpa I/O (kalkulasi, tren berat)
- `src/server/services/` alur bisnis
- `src/server/repos/` akses database
- `src/server/ai/` satu-satunya tempat memanggil Gemini
- `src/components/` UI

## Aturan kode
- Server Components secara default; `'use client'` hanya untuk yang interaktif.
- Semua input divalidasi dengan Zod di server. Error ke user jelas, tanpa stack trace.
- Setiap query data user WAJIB difilter `userId` dari sesi, bukan dari request.
- Pakai istilah di `GLOSSARY.md` untuk nama tipe, tabel, dan variabel.
- TDD untuk `src/domain` dan `src/server`: test gagal dulu, baru implementasi.

## Jangan
- Jangan kerjakan Non-Goals di `docs/PRD.md`.
- Jangan ganti stack di `docs/architecture.md` tanpa persetujuan.
- Jangan hardcode secret. Jangan log, kirim ke browser, atau commit API key user.
- Jangan simpan foto asli. Hanya thumbnail.
- Jangan simpan hasil AI tanpa konfirmasi user.
- Jangan lewati validasi atau hapus test agar build hijau.
- Jangan tambah warna, font, atau ukuran di luar `docs/design.md`.

## Cara kerja
- Kerjakan task di rencana berurutan tanpa minta izin per task. Tanya hanya untuk keputusan yang tidak tertulis.
- Task selesai jika cek wajib lulus. Commit per task.
- Task UI selesai jika sudah diperiksa di lebar 390px dan 1280px terhadap checklist di `docs/design.md`.

## Dokumen (baca hanya saat dibutuhkan)
| Kebutuhan | File |
|---|---|
| Fitur, scope, rumus, ERD, activity diagram | `docs/PRD.md` |
| Layar, navigasi, SEO & AI-SEO | `docs/feature-map.md` |
| Stack gratis `$0`, keamanan, offline-first | `docs/architecture.md` |
| Sebelum menyentuh UI | `docs/design.md` dan `DESIGN.md` |
| Arsitektur & batas modul (Agent Skill) | `.agents/skills/nalar-architecture/SKILL.md` |
| Istilah | `GLOSSARY.md` |
| Urutan pengerjaan | `docs/superpowers/plans/2026-12-30-nalar-pwa-polish.md` |

## Agent skills
- Alur: `grill-with-docs` → `to-tickets` → `implement` (dengan `tdd`) → `code-review`
- Bug: `diagnosing-bugs`. Coba tampilan: `prototype`.
- Audit sebelum rilis: `ponytail-audit` (plugin `ponytail` di Antigravity & OpenCode)
- Konfigurasi issue tracker dan dokumen domain dibuat oleh `setup-matt-pocock-skills` di `docs/agents/`.

## Pakai Skills Yang ada Di agent Opencode/Antigravity tergantung yang lagi digunakan

Gunakan skill yang tersedia di runtime agent aktif (`~/.agents/skills/` untuk skill bersama, `~/.config/opencode/skills/` untuk OpenCode, atau plugin Antigravity).

### Grill With Docs
- `grill-with-docs` — stres-test rencana, keputusan, dan dokumen sebelum mulai membangun.
- `grilling` / `grill-me` — tanya jawab mendalam untuk mematangkan keputusan desain & arsitektur.
- `domain-modeling` — rapikan istilah domain dan `GLOSSARY.md` / ADR.
- `codebase-design` — rancang modul dalam (*deep modules*) dan batas seam yang bersih.

### To Tickets
- `to-tickets` — pecah rencana/spec menjadi tiket kerja yang siap dieksekusi.
- `to-spec` — tulis spesifikasi teknis dari hasil diskusi.
- `to-questionnaire` — kumpulkan jawaban/keputusan yang belum jelas sebelum bikin tiket.
- `triage` — urutkan prioritas issue atau temuan bug.

### Implement
- `implement` / `implement-spec` — eksekusi tiket atau spesifikasi sampai tuntas.
- `tdd` — tulis test gagal dulu, baru implementasi (wajib untuk `src/domain` dan `src/server`).
- `prototype` — buat prototipe cepat untuk menguji alur atau tampilan.
- `diagnosing-bugs` — diagnosis sistematis untuk bug sulit dan regresi performa.
- `setup-pre-commit` — pasang hook pre-commit (lint, typecheck, test).
- `setup-ts-deep-modules` — rapikan struktur modul TypeScript.
- `migrate-to-shoehorn` — ganti type assertion `as` di file test dengan `@total-typescript/shoehorn`.
- `context7-mcp` — cek dokumentasi library terbaru (Next.js, Tailwind v4, Drizzle, Better Auth, Zod) saat implementasi (plugin Antigravity).

### Code Review
- `code-review` — tinjau perubahan berdasarkan standar repo dan spesifikasi.
- `ponytail-review` — review diff menyeluruh (bug, keamanan, beban nyata, tes, dan kode yang bisa dipangkas).
- `ponytail-audit` — audit seluruh repo dengan urutan prioritas perbaikan.
- `ponytail-debt` — kumpulkan komentar `shortcut:` menjadi daftar utang teknis.
- `ponytail-task-to-pr` — ubah task menjadi PR lengkap dengan loop review otomatis.
- `improve-codebase-architecture` — cari peluang penyederhanaan dan perbaikan arsitektur.
- `pr` — tulis deskripsi Pull Request yang jelas dan ringkas.
- `retro` — evaluasi hasil kerja setelah fitur atau fase selesai.

### UI, Frontend & Design
- `design-taste-frontend` — bangun UI web yang bersih, responsif, dan tidak terasa generik/template.
- `impeccable` — desain, audit, dan poles hierarki visual, tipografi, warna, layout, dan aksesibilitas.
- `unslop` — bersihkan tampilan yang terasa "AI-generated" agar punya karakter sendiri.
- `antislop` — aturan dasar anti-slop untuk UI, copy, dan komentar kode.
- `antislop-ui` — aturan warna, layout, komponen, motion, dan performa UI.
- `antislop-human` — kontras, keyboard navigation, fokus, state interaktif, dan aksesibilitas.
- `antislop-layoutmobile` — reflow layout responsif dari 390px (mobile) ke 1280px (desktop).
- `antislop-pixel` — cek presisi visual UI terhadap referensi atau design system.
- `antislop-copywriting` — poles headline, tombol, CTA, dan teks antarmuka.
- `antislop-code` — rapikan komentar kode agar ringkas dan bermakna.
- `humanizer` — buat teks/copy terdengar natural, bukan gaya AI.
- `motion-background` — latar belakang animasi ringan jika memang diperlukan.

### Riset, Dokumentasi & Pendukung
- `research` — riset fakta API/library dari sumber primer dan simpan ringkasannya.
- `perfect-docs` — susun dan audit dokumentasi proyek agar sinkron dengan kode.
- `writing-for-agents` — perbarui `AGENTS.md`, `CLAUDE.md`, atau skill agar efektif dibaca agent.
- `git-guardrails-claude-code` — pasang pengaman agar perintah git destruktif terblokir.
- `setup-matt-pocock-skills` — konfigurasi issue tracker dan dokumen domain di `docs/agents/`.
- `ponytail` / `ponytail-help` / `ponytail-gain` — atur level ketegasan Ponytail (`lite` / `full` / `ultra` / `off`).
- `ardia` / `cua-driver` — inspeksi dan pengujian langsung di browser/aplikasi jika dibutuhkan.

### MCP Servers
Gunakan MCP server yang sudah terpasang agar tidak menebak-nebak API, struktur kode, atau hasil UI:
- `context7` — ambil dokumentasi terbaru Next.js 16, Tailwind v4, Drizzle, Better Auth, Zod.
- `codebase-memory` — indeks dan telusuri arsitektur, symbol, serta call graph repo sebelum mengedit.
- `playwright` — uji E2E, cek tampilan responsif 390px & 1280px, dan ambil screenshot di browser.
- `firecrawl` — cari atau scrape referensi web/dokumentasi jika `context7` tidak cukup.
- `stitch` / `figcraft` — buat, inspeksi, atau sinkronkan desain UI jika memakai Stitch atau Figma.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
