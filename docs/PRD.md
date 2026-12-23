# PRD — NALAR (Nutrisi dan Nalar)
Versi 2.0 · 22 Desember 2026 · Status: draf menunggu persetujuan

> Know what you consume. Understand your nutrition. Build better habits.

## 1. Latar belakang
Orang yang susah naik berat badan sering merasa sudah makan banyak padahal belum surplus. Mencatat manual terasa berat, jadi berhenti di tengah jalan. NALAR membuat pencatatan cepat dan selalu menjawab: **hari ini kurang berapa, dan apakah berat saya bergerak?**

## 2. Tujuan dan ukuran berhasil
| Tujuan | Ukuran | Cara mengukur |
|---|---|---|
| Catat cepat | Foto → tersimpan median ≤30 detik; favorit ≤2 ketukan | Uji manual di iPhone |
| Konsisten | Pemilik mencatat ≥5 dari 7 hari selama 4 minggu | Jumlah hari ber-catatan |
| Berat naik terkendali | Rata-rata 0,25–0,5% berat badan per minggu | Grafik Berat |
| Bisa dipercaya | Semua angka AI bisa dikoreksi sebelum disimpan | Acceptance F3 |

## 3. Pengguna
| Persona | Kebutuhan | Hambatan (asumsi, belum dikonfirmasi) |
|---|---|---|
| Pemilik (susah naik berat) | Tahu sisa kalori, diingatkan lewat tampilan jadwal | Lupa atau cepat kenyang |
| Teman gym | Akun sendiri, data privat | Malas input manual |

Usia minimal 18 tahun. Tidak ada peran admin di dalam app.

## 4. Cerita pengguna
1. Sebagai pengguna baru, saya isi data tubuh dan langsung melihat target harian.
2. Sebelum makan, saya foto piring, koreksi porsinya, lalu simpan.
3. Untuk menu yang sama tiap hari, saya catat ulang tanpa memakai AI.
4. Sore hari, saya lihat kurang berapa dan slot mana yang belum terisi.
5. Tiap minggu, saya timbang dan memutuskan menerima atau menolak saran target.
6. Saat AI gagal atau kuota habis, saya tetap bisa mencatat.

## 5. Prioritas
| Prioritas | Fitur |
|---|---|
| Wajib (bisa dipakai) | F1 Akun, F2 Target, F3 Scanner, F4 Catatan, F5 Hari Ini |
| Wajib (rilis) | F6 Jadwal, F7 Berat, F8 Data dan pengaturan |
| Nanti | Lihat bagian 13 |

## 6. Spesifikasi fitur

### F1. Akun
- Daftar: nama, email, password (≥10 karakter), kode undangan. Masuk, keluar.
- Sesi bertahan 30 hari.
- Tanpa verifikasi email dan reset password otomatis di MVP. Reset dilakukan pemilik lewat script server.

Selesai jika:
- [ ] Tanpa kode yang benar, akun tidak dibuat
- [ ] Email ganda ditolak dengan pesan jelas
- [ ] Percobaan masuk dibatasi
- [ ] User A tidak bisa membaca atau mengubah data user B

### F2. Profil dan target
| Input | Batas |
|---|---|
| Tinggi | 120–230 cm |
| Berat | 30–250 kg, 1 desimal, koma diterima |
| Tanggal lahir | usia 18–80 |
| Jenis kelamin | pria / wanita (dipakai rumus) |
| Aktivitas | 1,2 · 1,375 · 1,55 · 1,725 · 1,9, masing-masing dengan contoh |
| Surplus | 250 · **300** · 500 kkal |

Rumus:
- BMR pria = 10·kg + 6,25·cm − 5·usia + 5; wanita = … − 161
- TDEE = BMR × faktor
- Kalori = TDEE + surplus, dibulatkan ke 10
- Protein = 1,8 g × kg
- Lemak = terbesar dari (25% kalori ÷ 9) dan (0,8 g × kg)
- Karbo = sisa kalori ÷ 4
- Gram dibulatkan ke bilangan bulat

Contoh uji: pria, 22 th, 175 cm, 55 kg, sedang, +300 → BMR 1538,75 · TDEE 2385 · **2690 kkal, P 99 g, L 75 g, K 405 g**.

- "Berat" untuk rumus = rata-rata timbangan 7 hari terakhir, atau berat awal.
- Target baru berlaku mulai hari diubah; hari lama tidak berubah.

Selesai jika:
- [ ] Hasil sama dengan contoh uji
- [ ] Input di luar batas ditolak di server
- [ ] Layar menyebut angka ini estimasi

### F3. AI scanner (BYOK Gemini)
**Pasang key:** tempel → tes → simpan terenkripsi. Tampil 4 karakter terakhir. Bisa diganti atau dihapus. Tampilkan peringatan: pada paket gratis, data dapat dipakai Google untuk meningkatkan produknya.

**Alur:** kamera/galeri → diperkecil di HP (sisi terpanjang 1280px, JPEG) → keterangan opsional (≤200 karakter) → analisis → draf → koreksi → simpan.

**Hasil per item:** nama, porsi rumah tangga, gram, kalori, protein, karbo, lemak, keyakinan (tinggi/sedang/rendah). Ditambah catatan asumsi (minyak, saus, santan).

**Di layar draf:** ubah gram (nutrisi ikut terskala), ubah angka, hapus dan tambah item, pilih slot dan waktu. Keyakinan rendah ditandai "Cek porsinya".

| Kondisi | Pesan dan jalan keluar |
|---|---|
| Belum ada key | Pasang key, atau isi manual |
| Key ditolak | Cek key di Saya |
| Kuota Google habis | Coba nanti, atau isi manual |
| Lewat 30 detik | Coba lagi (foto tidak hilang) |
| Bukan makanan | Foto ulang |
| Jawaban AI rusak | Dicoba ulang sekali, lalu isi manual |
| Tidak ada internet | Tahan draf di layar, coba lagi |

- Maksimal 30 scan per user per hari.
- Foto dan keterangan yang sama memakai hasil tersimpan.

Selesai jika:
- [ ] Draf tidak pernah tersimpan tanpa konfirmasi
- [ ] Setiap kondisi di tabel punya tes
- [ ] Key tidak pernah muncul di respons atau log

### F4. Catatan makan
- Sumber: foto, manual, favorit.
- Manual: nama, gram opsional, kalori wajib (0–5000 per item), makro opsional (0–500 g). Makro kosong dianggap 0 dan total ditandai "belum lengkap".
- 1–20 item per makan.
- Favorit: simpan dari makan mana pun, ganti nama, hapus. "Makan lagi" menyalin, jadi mengubah favorit tidak mengubah riwayat.
- Edit dan hapus kapan saja; hapus minta konfirmasi.
- Waktu boleh di masa lalu, tidak boleh di masa depan.

Selesai jika:
- [ ] Ketuk simpan dua kali menghasilkan satu catatan
- [ ] Makan lewat tengah malam masuk tanggal lokal yang benar

### F5. Hari Ini
- Sisa kalori sebagai angka terbesar, lalu protein, karbo, lemak.
- Melewati target: "lebih X kkal", bukan angka minus.
- Daftar makan per slot dengan thumbnail, ketuk untuk edit.
- Pindah tanggal; tombol Catat makan selalu terjangkau.
- Riwayat: 7 dan 30 hari, kalori dan protein terhadap target. Hari tanpa catatan tampil "tidak dicatat", bukan 0, dan tidak ikut rata-rata.

### F6. Jadwal makan
| Slot | Default | Jam default |
|---|---|---|
| Sarapan | 25% | 07.00 |
| Camilan pagi | 10% | 10.00 |
| Makan siang | 30% | 12.30 |
| Camilan sore | 10% | 16.00 |
| Makan malam | 25% | 19.00 |

- Persentase dan jam bisa diubah; total harus 100%.
- Sisa pembulatan masuk ke makan malam.
- Slot kosong menampilkan porsinya. Slot yang lewat jam ditandai "belum diisi".
- Jam dipakai untuk memilih slot otomatis. Belum ada notifikasi.

### F7. Berat dan penyesuaian
- Satu timbangan per tanggal (yang baru menimpa). Saran: pagi, setelah dari toilet, sebelum makan.
- Grafik dengan garis rata-rata 7 hari.
- Syarat saran: ≥3 timbangan di masing-masing dua periode 7 hari terakhir.
- Perubahan < 0,25%/minggu → +150 kkal; > 0,5% → −100 kkal; selain itu tetap.
- Sebelum menyarankan tambah kalori: jika asupan tercatat rata-rata di bawah 90% target, sarankan **penuhi target dulu**, bukan menaikkannya.
- Maksimal satu saran per 14 hari. Berlaku hanya jika disetujui.

### F8. Data dan pengaturan
- Ubah profil, jadwal, key, model AI, zona waktu.
- Ekspor CSV (catatan makan dan berat).
- Hapus akun: konfirmasi password, semua data terhapus.

## 7. Layar
Lihat `docs/feature-map.md`. Setiap layar punya state memuat, kosong, dan gagal.

## 8. Kebutuhan non-fungsional
| Area | Syarat |
|---|---|
| Perangkat | Safari iOS terbaru dan satu versi sebelumnya; Chrome, Edge desktop |
| PWA | Bisa dipasang ke Home Screen, safe area dihormati |
| Kecepatan | Hari Ini tampil ≤2,5 detik di 4G |
| Aksesibilitas | Kontras WCAG AA, target sentuh ≥44px, bisa dipakai keyboard |
| Bahasa | Indonesia; tagline Inggris |
| Privasi | Foto asli tidak disimpan; thumbnail ≤30 KB |
| Keamanan | Lihat `docs/architecture.md` |
| Cadangan | Pemulihan database lewat fitur Neon; cek retensi paketnya sebelum rilis |

## 9. Model data
Lihat `docs/architecture.md` bagian Data.

## 10. Stack (diputuskan)
Lihat `docs/architecture.md`: Next.js 16, TypeScript, Tailwind v4, Neon PostgreSQL, Drizzle, Better Auth, Gemini, Vercel.

## 11. Tahapan rilis
| Tahap | Isi | Task di rencana | Lolos jika |
|---|---|---|---|
| M1 | Fondasi, akun, target | 1–3 | Bisa daftar dan melihat target |
| M2 | Catat manual, Hari Ini | 4–5 | Dipakai sehari penuh tanpa AI |
| M3 | Scanner | 6 | 10 foto makanan asli diuji di iPhone, hasilnya dicatat |
| M4 | Favorit, berat, rilis | 7–9 | Teman gym bisa daftar dan memakai |

## 12. Risiko
| Risiko | Penanganan |
|---|---|
| Estimasi foto meleset (porsi, minyak, santan) | Koreksi wajib tersedia, keterangan user, tren berat jadi penentu |
| Model Gemini diganti Google | Daftar model di satu file |
| Kuota paket gratis terbatas | Favorit, cache, isi manual |
| Berhenti mencatat | Favorit 2 ketukan, jadwal slot |
| API key bocor | Enkripsi, tidak pernah dikirim ke browser |

## 13. Di luar MVP
**Kandidat berikutnya:** pengingat, saran menu padat kalori, ringkasan mingguan, mode gelap.
**Tidak dibuat:** native app, fitur sosial, barcode, wearable, program latihan, cutting, offline penuh, provider AI kedua.

## 14. Catatan kesehatan
NALAR bukan nasihat medis. Jika berat tidak naik walau surplus konsisten beberapa minggu, atau turun tanpa sebab, periksa ke dokter.

## 15. Pertanyaan terbuka
1. Hambatan utama surplus: lupa, cepat kenyang, waktu, atau biaya?
2. Makanan sehari-hari: rumahan, warteg, atau masak sendiri?
3. Berapa teman gym yang ikut?

Belum dijawab tidak menghalangi M1–M4.
