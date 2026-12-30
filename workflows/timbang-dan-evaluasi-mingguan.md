# Workflow: Timbang Pagi & Evaluasi Target Mingguan

Alur mingguan agar target kalori NALAR beradaptasi nyata dengan perubahan berat badan pengguna berdasarkan tujuannya (`Turun berat`, `Jaga berat`, atau `Naik berat`).

## Loop Metadata
- **Trigger:** Pengguna menimbang berat badan di pagi hari (ideal setelah ke kamar mandi dan sebelum makan), lalu membuka halaman `/berat` (atau mengeklik kartu `Berat Badan` di Beranda).
- **Frekuensi Disarankan:** 3–7 kali per minggu agar angka rata-rata akurat terhadap fluktuasi air tubuh harian.

## Alur Eksekusi & Push-Right
1. **Input Desimal Mudah (`55,4` atau `55.4`):**
   - Menerima tanda koma maupun titik. Jika salah ketik, setiap baris di `Riwayat Timbang` dapat dihapus ulang oleh pengguna.
   - Jika offline, timbangan langsung masuk daftar lokal HP dan tersinkron saat terhubung internet.
2. **Evaluasi Otomatis Di Server:**
   - Sistem menghitung rata-rata berat 7 hari ini vs 7 hari lalu (wajib `>= 3` timbangan di tiap minggu) dan mengecek apakah jeda sejak penyesuaian target terakhir sudah `>= 14 hari`.
   - Sistem juga memverifikasi konsistensi asupan (`>= 90%` target untuk mode naik berat; `<= 110%` untuk mode turun berat) agar tidak mengubah target saat catatan makan memang belum konsisten.
   - **Rule adaptasi per tujuan:**
     - **Naik berat:** ideal `+0,1` s.d. `+0,6 kg/minggu`. Di bawah `+0,1` -> saran `+150 kkal`; di atas `+0,6` -> saran `-150 kkal`.
     - **Turun berat:** ideal `-0,15` s.d. `-0,7 kg/minggu`. Stagnan/naik `> -0,15` -> saran `-150 kkal` (batas aman `>= 1.200 kkal`); turun terlalu cepat `< -0,7` -> saran `+150 kkal`.
     - **Jaga berat:** stabil `±0,25 kg/minggu`; di luar rentang -> koreksi `±150 kkal`.

## Checkpoint Manusia
- **Keputusan:** NALAR **tidak mengubah target secara diam-diam**. Kartu **Evaluasi Mingguan** menyajikan ringkasan rata-rata 2 minggu + alasan yang jelas + 1 tombol **`Terapkan ±150 kkal`** untuk persetujuan pengguna.
