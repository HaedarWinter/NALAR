# Feature Map & Navigasi Layar: NALAR

Setiap rute dalam App Router dipetakan secara eksplisit dengan status akses, mode luring, dan fitur utama.

---

## 1. Rute Publik & Autentikasi

| Rute | Nama Layar | Kondisi Tampil | Isi Utama & Aksi |
|---|---|---|---|
| `/` | **Beranda Publik** | Pengguna **belum masuk** | Landing page ramah pemula: penjelasan NALAR, pratinjau interaktif, alur 4 langkah, panel masuk cepat, tautan `/panduan`, `/tentang`, `/masuk`, `/daftar`. SEO & JSON-LD aktif. |
| `/panduan` | **Panduan Pemula** | Publik (tersedia juga offline) | Penjelasan awam Kalori/Protein/Karbo/Lemak, takaran porsi sendok/centong tanpa timbangan, tutorial pasang di layar HP (Android/iOS), & panduan langkah-per-langkah ambil kunci Google Gemini gratis. |
| `/tentang` | **Tentang & Privasi** | Publik | Penjelasan rumus target harian, keamanan kunci Gemini pengguna, privasi foto, dan dukungan offline. |
| `/masuk` | **Masuk** | Publik (redirect `/` jika sudah siap) | Login email+kata sandi atau Google OAuth. Validasi sisi server. |
| `/daftar` | **Daftar** | Publik | Daftar email, nama lengkap, kata sandi (>=10 karakter), wajib **Kode Undangan (`INVITE_CODE`)**, atau Google OAuth -> aktivasi undangan. |
| `/mulai` | **Mulai (Onboarding)** | Sesi aktif (`inviteVerified === true`), belum punya **Profile** | Form data biologis + aktivitas + surplus (`+300 kkal`), pratinjau hitung langsung **Target** harian (`BMR`, `TDEE`, P/K/L), simpan & masuk ke `/`. Juga melayani layar aktivasi `INVITE_CODE` jika user Google baru belum terverifikasi undangan. |

---

## 2. Rute Aplikasi Utama (Tersedia Online & Offline)

| Rute | Nama Layar | Navigasi | Isi Utama & Kemampuan Luring |
|---|---|---|---|
| `/` | **Hari Ini** | Tab 1 (`Hari Ini`) | **Label Gizi** (target, tercapai, sisa atau `"lebih X kkal"`, bar P/K/L), status sinkronisasi offline/online, daftar **5 Slot Makan** (`Sarapan 25%`, `Camilan Pagi 10%`, `Makan Siang 30%`, `Camilan Sore 10%`, `Makan Malam 25%`) beserta item dan tombol cepat `+ Catat`. |
| `/catat` | **Catat Makan** | Tab 3 (`Catat`) | 3 mode dalam antarmuka bersih: (1) **Cari & Manual (`<100ms`)** dari **FoodReference**, riwayat, dan **Favorite**; (2) **Foto AI (BYOK)** — nonaktif elegan saat offline atau belum ada key; (3) **Favorit 1-Ketuk**. Mendukung `clientId` outbox luring. |
| `/catat/draf` | **Draf AI** | Sub-rute `/catat` | Tampil thumbnail WebP `<=30 KB`, catatan asumsi Gemini, daftar **MealItem** yang bisa diedit/hapus sebelum simpan, badge peringatan `"Cek porsinya"` jika `confidence === "low"`. **Wajib klik Simpan** untuk persisten. |
| `/riwayat` | **Riwayat** | Tab 2 (`Riwayat`) | Switcher rentang **7 hari / 30 hari**, grafik batang Recharts vs garis Target, rata-rata harian (*hari tanpa catatan ditandai `"tidak dicatat"` dan dikecualikan dari pembagi*), daftar catatan harian. |
| `/berat` | **Berat & Saran** | Tab 4 (`Berat`) | Input timbang pagi dengan desimal koma (`55,4 kg`), status luring outbox, grafik tren Recharts 7 hari, kartu **Suggestion** (+150 / -150 kkal atau info kondisi konsistensi `<90%`), tombol **Terapkan ke Target**. |
| `/saya` | **Saya (Pengaturan)** | Tab 5 (`Saya`) | Edit **Profile**, editor persentase **5 Slot Makan** (harus berjumlah 100%), pengelola API key BYOK terenkripsi (simpan/uji/hapus, tampil 4 digit terakhir + pilihan model + peringatan privasi Gemini free tier), status cache PWA luring, tombol **Ekspor CSV**, Keluar, dan **Hapus Akun**. |

---

## 3. Aset Teknis & Discoverability SEO / AI-SEO

- `/manifest.webmanifest` (`src/app/manifest.ts`): Metadata PWA instalabel, ikon `192x192`, `512x512`, maskable & apple-touch-icon.
- `/sw.js` (`public/sw.js`): Service worker cache aset statis + fallback shell luring.
- `/robots.txt` (`src/app/robots.ts`): Izinkan crawling `/`, `/tentang`, `/masuk`, `/daftar`; blok `/api/*`, `/mulai`, `/catat/*`, `/riwayat`, `/berat`, `/saya`.
- `/sitemap.xml` (`src/app/sitemap.ts`): Daftar rute publik terindeks.
- `/llms.txt` (`public/llms.txt`): Ringkasan terstruktur ramah agen AI mengenai fungsi, fitur, privasi BYOK, dan rute publik NALAR.
