# Desain — NALAR: Lavender-Wave & Bento Studio

Panduan sistem desain resmi **NALAR (Nutrisi dan Nalar)** berdasarkan referensi antarmuka pengguna (*Lavender-Wave + Twin-Leaf Landing* dan *FlavorFit Bento Studio Dashboard*).

## 1. Palet Warna & Kontras WCAG AA
Seluruh pasangan teks dan latar wajib menjaga kontras **>= 4,5:1** untuk teks isi serta **>= 3:1** untuk angka besar.

| Token | Hex | Kegunaan | Aturan Kontras |
|---|---|---|---|
| `ink` | `#181A22` | Teks utama, tombol sekunder aktif, pil nav aktif | `17,4:1` di `paper` |
| `paper` | `#FFFFFF` | Kartu Bento, bar pencarian, kartu masuk | Permukaan utama bersih |
| `mist` | `#F5F6FB` | Latar kanvas utama aplikasi & track batang grafik | Permukaan netral lembut |
| `line` | `#E4E6F0` | Garis tepi `1px` tipis & pemisah daftar | Pembatas halus tanpa kotak berat |
| `muted` | `#585E6E` | Teks sekunder, label jam/porsi, `"tidak dicatat"` | `6,4:1` di `paper` |
| `violet` | `#6351E2` | Aksen ungu utama, grafik bar aktif, kartu Foto Pintar | Wajib teks `paper` (`5,5:1`) |
| `violet-deep` | `#4E3CC9` | Teks tautan di atas latar ungu lembut (`lavender`) | Wajib di `paper`/`lavender` (`7,4:1`) |
| `lavender` | `#ECE7FF` | Gelombang lembut latar hero & banner penutup | Dipasangkan teks `ink` |
| `leaf` | `#3F831B` | Tombol utama hijau segar, centang jadwal, ikon daun | Wajib teks `paper` (`4,7:1`) |
| `leaf-deep` | `#2E6810` | Teks kecil hijau di atas putih/`mist` (WCAG AA) | Kontras `>= 6,5:1` di `paper`/`mist` |
| `lime` | `#BBE95F` | Tombol aksi cerah di atas banner ungu | **Wajib teks `ink`** (`13,5:1`) |
| `amber` | `#F5C443` | Hari aktif kalender jadwal, tombol simpan/favorit cepat | **Wajib teks `ink`** (`11,9:1`) |
| `sky` | `#2B84D8` | Ikon & gelombang kartu Konsistensi | Teks angka `ink` di `tint-sky` |
| `coral` | `#E2554D` | Busur grafik Kalori Harian | Teks angka `ink` di `tint-coral` |
| `protein` | `#A82452` | Badge solid & indikator Protein | Teks `paper` (`6,3:1`) |
| `carbs` | `#9A5208` | Badge solid & indikator Karbohidrat | Teks `paper` (`5,7:1`) |
| `fat` | `#156E60` | Badge solid & indikator Lemak | Teks `paper` (`5,8:1`) |
| `danger` | `#C6352E` | Pesan galat validasi, kalori berlebih, hapus akun | Teks `paper` (`5,3:1`) |
| `tint-sky` | `#E6F3FF` | Latar pastel kartu Konsistensi | Dipasangkan teks `ink` |
| `tint-amber` | `#FDF5E2` | Latar pastel kartu Berat Pagi & ring Protein | Dipasangkan teks `ink` |
| `tint-lime` | `#EEFAE5` | Latar pastel kartu Protein Harian | Dipasangkan teks `ink` |
| `tint-coral` | `#FCECEC` | Latar pastel kartu Kalori Harian | Dipasangkan teks `ink` |
| `tint-mint` | `#E9F7F3` | Latar pastel kapsul ring Lemak | Dipasangkan teks `ink` |
| `tint-lavender` | `#F1EDFF` | Latar pastel kapsul ring Karbohidrat & langkah | Dipasangkan teks `ink` |

## 2. Tipografi: Plus Jakarta Sans (Skala Fluida Konsisten)
- **Font:** `Plus Jakarta Sans` (beban `400`, `500`, `600`, `700`, `800`), selalu gunakan `tabular-nums` pada angka kalori, gram, berat kg, dan persentase agar tidak bergeser.
- **Display Hero (`type-hero`):** `clamp(28px -> 36px)`, `font-extrabold`, `tracking-[-0.025em]`, `leading-[1.12]`, `text-wrap: balance`.
- **Judul Seksi Landing (`type-section-title`):** `clamp(21px -> 26px)`, `font-extrabold`, `leading-[1.22]`.
- **Judul Layar & Sapaan (`type-page-title`):** `clamp(22px -> 26px)`, seragam di seluruh halaman aplikasi (`Hari Ini`, `Catat`, `Draf`, `Riwayat`, `Berat`, `Saya`, `Mulai`, `Tentang`, `Panduan`).
- **Judul Kartu & Modal (`type-card-title`):** `clamp(16px -> 18px)`, `font-extrabold`, seragam di setiap kartu Bento dan dialog.
- **Angka KPI & Metrik (`type-kpi-value`):** `clamp(18px -> 21px)`, `font-extrabold`, `tabular-nums` — memastikan semua tile 2×2 dan ringkasan proporsional di 360px hingga 1280px+.
- **Input Seluler (`input` & `select`):** Wajib `>= 16px` (`text-base`) pada mobile agar browser iOS/Android tidak melakukan auto-zoom saat mengetik.

## 3. Simbol & Identitas Merek
- **Logo Twin-Leaf NALAR:** Dua helai daun geometris hijau daun (`#499822` & `#72BD35`) membentuk huruf awal pertumbuhan alami dengan tulang daun bersih di atas kanvas persegi `256x256`. Tersedia varian favicon, maskable 512px, serta SVG polos.

## 4. Tata Letak Utama
- **Landing Page (`/` saat tamu):**
  1. Navbar bersih (`NALAR` kiri · `Beranda`, `Cara Kerja`, `Fitur`, `Tentang` tengah · `Masuk` + pil `leaf` `Mulai Gratis` kanan).
  2. Hero gelombang lavender lembut dengan pemisah lengkung putih halus di bawah:
     - Kiri: Pil kategori lembut, judul utama `"Kenali pola makanmu. Mulai dari hal sederhana."`, subjudul ramah pemula, CTA `leaf` `"Mulai Sekarang"` + pil putih `"Lihat Cara Kerja"`, catatan kepercayaan singkat.
     - Tengah: Pratinjau bingkai putih dasbor NALAR yang menampilkan angka nyata (`1.450 / 2.690 kkal`, progres Protein/Karbo/Lemak, daftar makan, grafik 7 hari ungu).
     - Kanan: Kartu apung putih `"Selamat datang di NALAR"` dengan opsi Google & email/password.
  3. `"Cara memulai"` 4 langkah bernomor ungu (`01`..`04`), 3 kartu fitur sehari-hari, serta banner penutup ungu lembut ber-tombol `lime` `"Mulai Gratis"`.
- **Dasbor Hari Ini (`1280px` & `390px`):**
  1. Header desktop dengan kapsul navigasi hitam `#181A22` untuk tab aktif, avatar akun kanan, dan bar pencarian kapsul lebar di atas ruang kerja.
  2. Grid 3 kolom bento (`1280px`) yang tertumpuk alami di `390px` dengan bottom tab bar 5 menu.
  3. Kolom 1: `Jadwal hari ini` dengan pemilih tanggal 7 hari (`amber` aktif) & timeline vertikal 5 slot makan bertitik centang hijau.
  4. Kolom 2: Grid 2×2 metrik pastel (`Konsistensi`, `Berat Pagi`, `Protein`, `Kalori`) + `Asupan harian` 3 ring makro + `Aktivitas 7 hari` batang vertikal ungu (`violet` aktif).
  5. Kolom 3: `Catat cepat & Favorit` bertombol `amber` penuh + kartu ungu gradien `"Foto Makanan Pintar"`.

## 5. Bahasa & Anti-Slop Checklist
- [ ] Seluruh copywriting dapat dipahami pemula tanpa istilah teknis developer
- [ ] Zero em dash (`—`) di antarmuka pengguna
- [ ] Zero fitur fiktif di luar ruang lingkup aplikasi
- [ ] Zero horizontal overflow pada lebar `390px` dan `1280px`

## 6. Token CSS (`@theme`)
```css
@theme {
  --color-ink: #181A22;
  --color-paper: #FFFFFF;
  --color-mist: #F5F6FB;
  --color-line: #E4E6F0;
  --color-muted: #585E6E;
  --color-violet: #6351E2;
  --color-violet-deep: #4E3CC9;
  --color-lavender: #ECE7FF;
  --color-leaf: #3F831B;
  --color-lime: #BBE95F;
  --color-amber: #F5C443;
  --color-sky: #2B84D8;
  --color-coral: #E2554D;
  --color-protein: #A82452;
  --color-carbs: #9A5208;
  --color-fat: #156E60;
  --color-danger: #C6352E;
  --color-tint-sky: #E6F3FF;
  --color-tint-amber: #FDF5E2;
  --color-tint-lime: #EEFAE5;
  --color-tint-coral: #FCECEC;
  --color-tint-mint: #E9F7F3;
  --color-tint-lavender: #F1EDFF;
  --radius-base: 14px;
}
```
