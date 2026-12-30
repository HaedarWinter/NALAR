# Workflow: Catat Makan Harian (< 15 Detik) & Koreksi

Alur berulang utama pengguna (3–5 kali sehari) untuk mencatat asupan harian tanpa hambatan, baik online maupun saat sinyal hilang.

## Loop Metadata
- **Trigger:** Pengguna baru selesai atau hendak makan pada salah satu dari 5 **Waktu Makan** (`Sarapan`, `Camilan pagi`, `Makan siang`, `Camilan sore`, `Makan malam`).
- **Frekuensi:** Setiap hari, rata-rata 3–5 kali/hari.
- **Tujuan Selesai:** Catatan masuk ke tanggal lokal aktif dan ringkasan kalori/gizi terhitung instan di layar.

## Alur Eksekusi & Push-Right
1. **Cari / Pilih Cepat (`< 100 ms` lokal):**
   - Pengguna mengetik di bar pencarian atas, `Catat cepat`, atau halaman `Catat`.
   - Sistem langsung mengutamakan kecocokan dari **Favorit**, diikuti **Riwayat pribadi**, lalu **Daftar Menu Indonesia**.
2. **Pilih Porsi Awam Tanpa Timbangan:**
   - Saat memilih menu, angka kalori dan gizi langsung terisi untuk `1 porsi` standar.
   - Pengguna cukup mengetuk pengali cepat (`½`, `1`, `1½`, `2 porsi`) atau membuka `Ubah gram tepat` bila membawa timbangan. Detail P/K/L dilipat default di `Catat cepat` (`Detail gizi opsional`) agar form tetap pendek.
3. **Jalur Pintas Pengulangan (`Salin kemarin` & `Favorit`):**
   - Bila slot kosong dan hari sebelumnya memiliki catatan di waktu makan yang sama, tombol **`Salin kemarin`** langsung menyalin menu kemarin dengan satu ketukan.
   - Menu rutin tersedia di tab **`Favorit`** untuk catat 1-ketuk.
4. **Simpan Optimistis & Antre Offline:**
   - UI langsung menampilkan item dan angka baru seketika.
   - Jika sedang offline, mutasi ber-`clientId` unik disimpan di antrean HP dan dikirim otomatis saat online kembali.
5. **Koreksi Tanpa Ulang (`Edit Panel` & `Urungkan`):**
   - Mengetuk catatan tersimpan membuka **Panel Edit** untuk ganti porsi/kalori/nama, memindahkan ke waktu makan lain, atau menjadikannya **Favorit**.
   - Menghapus catatan menampilkan banner **`Urungkan` (6 detik)** agar salah pencet langsung pulih.

## Checkpoint Manusia
- **Tidak perlu checkpoint konfirmasi tambahan saat menyimpan menu manual/katalog** — pengguna langsung melihat hasil terhitung di `Hari ini`, dan koreksi kapan saja lewat ketuk item atau `Urungkan`.
