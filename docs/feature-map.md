# Alur dan Layar — NALAR

## Alur utama
```mermaid
flowchart TD
  A([Buka NALAR]) --> B{Sudah masuk?}
  B -->|Belum| C[Masuk / daftar dengan kode]
  B -->|Sudah| D{Profil lengkap?}
  C --> D
  D -->|Belum| E[Isi data tubuh] --> F[Lihat target] --> G[Pasang API key, boleh lewati]
  D -->|Sudah| H[Hari Ini]
  G --> H
  H --> I{Cara catat}
  I -->|Foto| J[Kamera / galeri + keterangan]
  I -->|Favorit| K[Pilih menu]
  I -->|Manual| L[Isi item]
  J --> M{Analisis berhasil?}
  M -->|Tidak| N[Coba lagi / foto ulang] --> J
  M -->|Tidak| L
  M -->|Ya| O[Periksa dan ubah draf]
  O --> P[Simpan]
  K --> P
  L --> P
  P --> H
```

## Alur mingguan
```mermaid
flowchart LR
  A[Timbang] --> B{Data 2 minggu cukup?}
  B -->|Belum| A
  B -->|Ya| C{Kenaikan sesuai?}
  C -->|Ya| D[Target tetap]
  C -->|Tidak| E[Saran target] --> F{Setuju?}
  F -->|Ya| G[Target baru mulai hari ini]
  F -->|Tidak| D
```

## Layar
Navigasi bawah (HP) atau samping (desktop): **Hari Ini · Riwayat · [Catat] · Berat · Saya**.

| Rute | Isi | Kosong / gagal |
|---|---|---|
| `/masuk`, `/daftar` | Tagline, form | Pesan di bawah field |
| `/mulai` | Data tubuh → target → key | Bisa lewati key |
| `/` | Label Hari Ini, slot makan | "Belum ada catatan. Catat makan pertama." |
| `/catat` | Foto, Favorit, Manual | Tanpa key: arahkan ke Pengaturan, manual tetap jalan |
| `/catat/draf` | Item yang bisa diubah | Keyakinan rendah ditandai "Cek porsinya" |
| `/riwayat` | 7 dan 30 hari vs target | "Riwayat muncul setelah hari pertama." |
| `/berat` | Input, grafik, saran target | "Butuh 3 timbangan per minggu untuk saran." |
| `/saya` | Profil, slot, API key, ekspor, hapus akun | |
