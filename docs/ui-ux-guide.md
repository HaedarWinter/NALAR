# Panduan UI/UX & Bahasa untuk Orang Awam — NALAR

Dokumen ini menjadi pegangan tata letak, interaksi harian, serta gaya bahasa agar siapa saja (termasuk pengguna yang baru pertama kali mencatat kalori) langsung paham dan nyaman memakai NALAR tanpa membaca istilah teknis.

---

## 1. Kamus Bahasa Orang Awam (Wajib Diikuti UI & Panduan)

Seluruh teks yang terlihat pengguna harus memakai istilah sehari-hari yang akrab di meja makan Indonesia:

| Hindari di Layar (Istilah Teknis) | Pakai di Layar (Bahasa Awam) | Keterangan Tambahan (via Tombol Bantu `?`) |
|---|---|---|
| `BMR` / `TDEE` / `Mifflin-St Jeor` | **Perkiraan kebutuhan energi harianmu** | Dihitung dari tinggi, berat, usia, dan aktivitasmu. |
| `Surplus / Defisit Kalori` | **Naik berat / Turun berat / Jaga stabil** | Angka ±300 / -350 kkal cukup ditampilkan sebagai catatan pelengkap. |
| `Makronutrien` (`P / K / L`) | **Zat gizi utama (Protein, Karbo, Lemak)** | Protein pembentuk otot, karbo bahan bakar gerak, lemak pelindung hormon. |
| `Slot Makan` | **Waktu makan** (`Sarapan` sampai `Makan malam`) | Membagi porsi harian supaya tidak menumpuk di malam hari. |
| `BYOK` / `AES-256-GCM` | **Kunci Google Gemini milikmu** | Tersimpan aman di server agar hanya kamu yang memakai kuotamu. |
| `Offline-First PWA` / `IndexedDB` | **Tetap jalan saat sinyal hilang** / **Simpan ke layar utama HP** | Catatan disimpan di HP dan terkirim otomatis saat sinyal normal. |
| `Idempotent Outbox Sync` | **Disimpan di HP, terkirim otomatis saat online** | Menghindari catatan ganda walau jaringan putus-nyambung. |
| `Gramasi` saja (`150g`, `300g`) | **Porsi awam (`½`, `1`, `1½`, `2 porsi` / `centong` / `potong`)** + `Ubah gram tepat` | Pemula cukup pilih porsi biasa; yang memakai timbangan dapur tetap bisa ketik gram tepat. |

---

## 2. Prinsip Tata Letak Bento (`1280px` & `390px`)

1. **Desktop `1280×800` Muat Dalam Satu Layar Nyaman:**
   - Baris atas: Sapaan personal `"Halo, [Nama]"` + kolom pencarian makanan lebar penuh + pill akses `Daftar Menu`.
   - Kolom 1 (`Jadwal hari ini`): Pemilih tanggal (geser sampai **30 hari** + pill cepat `"Hari ini"` saat meninjau tanggal lalu). Waktu makan kosong tampil ringkas (`1 baris`), memiliki tombol cepat **`Salin kemarin`** bila kemarin ada catatan di waktu makan tersebut, dan tombol **`+`**.
   - Kolom 2 (`Hari ini` & `Asupan`): 4 kartu metrik pastel (`Konsistensi`, `Berat Badan`, `Protein`, `Kalori`) tetap ringkas sehingga **Asupan harian** (3 cincin gizi) dan **Aktivitas 7 hari** terlihat jelas tanpa harus menggulir jauh.
   - Kolom 3 (`Catat cepat` + `Foto Makanan Pintar`): Form cepat fokus pada **Nama makanan**, **Porsi (`½ / 1 / 1½ / 2`)**, **Kalori**, dan **Waktu makan**; input Protein/Karbo/Lemak disimpan rapi di balik toggle **"Detail gizi (opsional)"** agar kartu ungu `Foto Makanan Pintar` ikut tampil utuh di layar desktop.
2. **HP `390×844` Ringkas Tanpa Scroll Berlebihan:**
   - **Mobile Mini-Topbar:** Logo `NALAR` di kiri + tombol ikon `?` menuju `/panduan` + indikator koneksi offline di kanan.
   - **Kartu Laporan `2×2`:** Di layar HP (`390px`), 4 kotak pastel `Laporan` tetap disusun **2 kolom × 2 baris** (`grid-cols-2 gap-2.5`) sehingga menghemat ±340px tinggi halaman.
   - **Navigasi Bawah 5 Tab:** Tetap menempel rapi di bawah dengan area sentuh minimal `44×44px` (`Hari Ini`, `Riwayat`, `Catat`, `Berat`, `Saya`).

---

## 3. Keamanan Emosional & Pemulihan Kesalahan (*No Dead Ends*)

1. **Edit Tanpa Hapus-Tulis Ulang:** Ketuk catatan makan mana saja di `Jadwal hari ini` untuk membuka panel **Edit Makan** — ubah nama, pilih ulang pengali porsi (`½ / 1 / 1½ / 2 porsi`), ubah kalori/gizi, pindahkan waktu makan (`Sarapan` <-> `Makan malam`), simpan langsung menjadi **Favorit**, atau hapus.
2. **Toast `Urungkan` 6 Detik:** Menghapus makan tidak memblokir pengguna dengan dialog konfirmasi berat; gantinya tampil banner **"Catatan dihapus — Urungkan"** selama 6 detik yang bisa mengembalikan catatan seketika.
3. **Salin dari Kemarin:** Slot kosong di hari ini menyediakan tombol **"Salin kemarin"** jika pola makan harian sering berulang (misalnya sarapan oatmeal atau makan siang favorit).
4. **Grafik Timbang yang Jujur saat Baru Mulai:** Ketika catatan timbang baru `0` atau `1` hari, area grafik menampilkan panduan singkat *"Timbang minimal 2 hari untuk menggambar garis perkembanganmu"*, bukan titik mengambang yang membingungkan, dan pengguna bisa menghapus angka yang salah ketik.

---

## 4. Sistem Bantuan Pemula di Dalam Aplikasi

- **Checklist `"Baru Mulai?"`** di bagian atas Beranda bagi akun baru (bisa dilipat atau ditutup setelah selesai):
  1. Cek tujuan & target harianmu (Turun / Jaga / Naik berat)
  2. Catat makanan pertamamu hari ini
  3. Pasang NALAR ke layar utama HP agar seperti aplikasi biasa
  4. Opsional: pasang kunci Google Gemini gratis untuk fitur foto makanan
- **Tombol Bantu `?` (`InfoTip`):** Diletakkan tepat di sebelah istilah yang sering ditanyakan pemula (Kalori, Protein/Karbo/Lemak, Takaran Porsi, Saran Mingguan, Kunci Google Gemini).
- **Halaman Publik `/panduan`:** Berisi penjelasan visual ramah pemula (analogi nutrisi, daftar takaran centong/potong/sendok Indonesia, cara pasang PWA di Android & iPhone, dan tutorial klik-per-klik membuat kunci Google Gemini gratis tanpa biaya).
