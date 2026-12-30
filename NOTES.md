# NOTES — Konteks Dunia Pengguna & Istilah Kanonik NALAR

Catatan lapangan mengenai siapa pengguna NALAR, kebiasaan mereka, perangkat yang dipakai, dan istilah resmi aplikasi untuk spesifikasi alur di `workflows/*.md`.

## Dunia Pengguna Nyata
- **Profil pengguna:** Campuran antara **orang awam** yang baru pertama kali peduli jumlah makan/berat badan, pekerja kantoran/mahasiswa yang makan di warteg atau warung padang, dan teman gym yang rutin memantau protein & kenaikan berat badan.
- **Momen kritis kegagalan aplikasi diet biasa:**
  1. Aplikasi menanyakan gramasi tepat (`"masukkan berat beras matang 137g"`) padahal user beli nasi bungkus atau ambil 1 centong.
  2. Form input terlalu panjang atau memaksa mengisi Protein/Karbo/Lemak ketika user cuma tahu perkiraan kalori.
  3. Sinyal lemah di ruang gym atau parkir basement membuat halaman muter terus dan catatan batal tersimpan.
  4. Salah pencet hapus atau salah pilih waktu makan (`Sarapan` masuk ke `Makan siang`) lalu harus menulis ulang dari awal.
  5. Istilah asing (`BMR`, `TDEE`, `BYOK`, `AES-256`, `PWA`) membuat orang awam takut salah pencet.

## Saluran & Alat Utama
- **Browser HP & Desktop** (Safari iOS, Chrome Android, desktop Chrome/Safari) sebagai Progressive Web App terpasang ke Home Screen.
- **Google Gemini (kunci pribadi user)** sebagai mesin perkiraan foto opsional (tetap aman jika tidak diisi; app berjalan penuh tanpa AI).
- **Penyimpanan lokal perangkat (IndexedDB + Cache)** sebagai tempat cadangan otomatis saat offline.

## Istilah Kanonik di Antarmuka
- **Waktu Makan (5 slot):** `Sarapan`, `Camilan pagi`, `Makan siang`, `Camilan sore`, `Makan malam`.
- **Tujuan Pengguna:** `Turun berat` (`-350 kkal`), `Jaga berat` (`0 kkal`), `Naik berat` (`+300 kkal`).
- **Porsi Awam:** `½ porsi`, `1 porsi`, `1½ porsi`, `2 porsi` (selalu disertai pilihan ubah gram tepat untuk yang menimbang).
- **Draf Foto:** Hasil perkiraan foto makanan yang belum masuk catatan sampai pengguna menekan **Simpan makan**.
