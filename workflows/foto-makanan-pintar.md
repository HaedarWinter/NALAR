# Workflow: Foto Makanan Pintar -> Tinjau Draf

Alur pencatatan visual ketika makanan tidak ada di daftar menu (misalnya makanan prasmanan atau masakan rumah campuran) menggunakan kunci Google Gemini milik pengguna.

## Loop Metadata
- **Trigger:** Pengguna menekan **Scan foto** (di kartu ungu Beranda atau tab `Foto Pintar` di `/catat`) dan memilih/memotret piring makan.
- **Prasyarat:** Perangkat sedang online, kunci Google Gemini sudah diisi di `/saya`, dan pemakaian hari ini `< 30` kali.
- **Tujuan Selesai:** Pengguna meninjau hasil perkiraan, memperbaiki porsi yang meragukan, lalu menyimpannya ke waktu makan yang dipilih.

## Alur Eksekusi & Push-Right
1. **Kompresi Lokal & Privasi:**
   - Browser mengecilkan foto menjadi ukuran kirim hemat kuota serta membuat **thumbnail ringkas (`<= 30 KB` WebP)**. Foto resolusi asli tidak pernah dikirim atau disimpan di server.
2. **Cek Cache & Analisis AI:**
   - Server mencocokkan sidik jari SHA-256 gambar; jika sama dengan pemindaian `<= 24 jam`, server mengembalikan hasil cache tanpa memakai kuota pemindaian tambahan.
   - Jika baru, server mendekripsi kunci Google Gemini pengguna di memori seketika, mengirim permintaan perkiraan terstruktur, dan menandai item yang porsinya kurang terlihat jelas dengan label **`Cek porsinya`**.
3. **Dorong Seluruh Pekerjaan Sebelum Meminta User (*Push Right*):**
   - Pengguna langsung diantar ke layar `/catat/draf` yang sudah terisi penuh: thumbnail kecil piring, catatan asumsi porsi, pilihan waktu makan, total kkal/gizi, serta kotak edit per item makanan.

## Checkpoint Manusia (Wajib)
- **Keputusan:** AI **dilarang** menyimpan langsung ke catatan harian. Pengguna meninjau daftar draf (`/catat/draf`), mengetuk `Simpan makan` jika sudah pas, mengoreksi angka/item, atau menekan `Buang Draf`.
- **Brief di Layar:** Ringkasan 1 baris asumsi porsi + total kkal + badge kuning `Cek porsinya` hanya pada komponen yang meragukan.
