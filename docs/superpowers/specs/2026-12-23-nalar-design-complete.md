# NALAR Design Completion

## Intent
Menyelesaikan parity desain NALAR untuk rute utama desktop/mobile tanpa membuat setiap kombinasi state menjadi frame terpisah.

## Goals
- Semua rute utama punya representasi desktop: Masuk, Daftar, Mulai, Hari Ini, Catat, Draf AI, Riwayat, Berat, Saya.
- Mobile menutup gap wajib: Daftar, Mulai langkah 1/3, Catat Favorit/Manual, state AI penting, Riwayat 30 hari/kosong, Berat data kurang, Model AI/Zona waktu.
- State kosong, gagal, loading/no-key yang memengaruhi alur terlihat dan punya tindakan lanjut.
- Token docs/design.md dipatuhi: warna, Archivo, ukuran, radius, garis, touch target.
- Frame utama lolos pemeriksaan visual 390px dan 1280px.

## Non-goals
- Tidak membuat frame untuk setiap kombinasi hover/focus/loading.
- Tidak mengubah PRD, stack, atau struktur produk.
- Tidak menambah fitur di luar MVP.

## Approach
Satu frame per layar utama, memakai komponen yang sudah ada dan menduplikasi frame existing bila cocok. State penting dibuat sebagai frame tambahan hanya bila state mengubah layout/copy secara signifikan. Pendekatan ini menjaga file tetap terbaca dan cukup sebagai handoff implementasi.

## Scope
- Tambah desktop: Masuk, Daftar, Mulai, Catat Foto/Favorit/Manual, Draf AI, Saya.
- Tambah mobile: Daftar, Mulai 1/3, Catat Favorit/Manual, AI no-key/error, Riwayat 30 hari/kosong, Berat data kurang.
- Perbaiki over-target, focus ring, arrow error, warna bar Riwayat, nav order, dan bobot `Semi Bold`.
- Cek screenshot dan sinkronkan file `.figcraft` ke repo.

## Acceptance
- Semua frame baru berada di page yang benar, tidak terpotong pada ukuran frame.
- Tidak ada warna/font baru.
- Copy mengikuti PRD dan docs/feature-map.md.
- File ArtCraft dan `NALAR/nalar-design.figcraft` punya MD5 sama.
