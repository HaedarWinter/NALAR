# Product Requirements Document (PRD): NALAR (Nutrisi dan Nalar)

**Versi:** 3.0 (Offline-First PWA & Free-Tier Production Spec)  
**Status:** Disetujui untuk Implementasi  
**Bahasa UI:** Bahasa Indonesia (`"kamu"`)

---

## 1. Latar Belakang Masalah & Tujuan Aplikasi

### 1.1 Latar Belakang Masalah
Banyak individu yang sedang menjalani fase *bulking* (surplus kalori terukur) maupun pengelolaan komposisi tubuh di Indonesia menghadapi tiga hambatan utama:
1. **Friksi Pencatatan Makanan Lokal:** Aplikasi pelacak kalori generik dipenuhi database makanan Barat, mewajibkan penimbangan tiap bahan secara manual, dan gagal mengenali porsi warung atau masakan rumahan Indonesia (*nasi padang*, *tempe orek*, *ayam bakar*, *warteg*).
2. **Kebergantungan Jaringan & Biaya Langganan:** Mayoritas aplikasi nutrisi bergantung penuh pada koneksi internet dan membatasi fitur inti di balik langganan bulanan berbayar, sehingga tidak bisa dipakai cepat di gym atau lokasi sinyal lemah.
3. **Target Statis Tanpa Nalar Progres:** Banyak aplikasi hanya menghitung kalori harian tanpa menautkan konsistensi asupan dengan tren berat badan mingguan untuk memberi saran penyesuaian surplus yang masuk akal.

### 1.2 Tujuan Aplikasi
NALAR adalah Progressive Web App (PWA) pelacak nutrisi dan progres berat badan yang dirancang untuk penggunaan pribadi dan komunitas kecil (*invite-only*):
1. Menurunkan waktu catat makan menjadi di bawah 15 detik melalui **pencarian lokal instan (`<100ms`)**, **Favorit 1-ketuk**, dan **estimasi foto makanan via Gemini BYOK** (*Bring Your Own Key*) dengan wajib konfirmasi pengguna.
2. Menghitung **Target** kalori dan makronutrien yang transparan dari **Profile** (`BMR` Mifflin-St Jeor + faktor aktivitas `TDEE` + `surplusKcal`), dibagi ke **5 Slot Makan** harian.
3. Tetap dapat dipakai saat koneksi terputus (**offline-first** berbasis Service Worker + IndexedDB) dan tetap **$0 biaya operasional wajib** untuk developer maupun pengguna.

---

## 2. Daftar Fitur Inti & Prioritas

| Kode | Fitur | Prioritas | Status Target | Keterangan |
|---|---|---|---|---|
| **F1** | **Autentikasi & Gerbang Undangan (`INVITE_CODE`)** | **P0 (Wajib)** | Rilis MVP | Daftar email+sandi dan OAuth Google, wajib verifikasi `INVITE_CODE` sebelum akses profil/target |
| **F2** | **Kalkulator Target Ilmiah & Pembagian 5 Slot Makan** | **P0 (Wajib)** | Rilis MVP | `BMR` Mifflin-St Jeor, `TDEE`, `surplusKcal`, pembagian makro (Protein 1,8 g/kg BB, Lemak 25% kkal, Karbohidrat sisa), dan edit persentase 5 slot (total 100%) |
| **F3** | **Catat Makan Luring & Daring (Manual + Pencarian `<100ms`)** | **P0 (Wajib)** | Rilis MVP | Pencarian kamus pangan lokal + riwayat + **Favorite** via IndexedDB (`<100ms`), entri multi-item **MealItem**, antrean **OutboxMutation** saat luring |
| **F4** | **Estimasi Foto Makanan AI (BYOK Gemini)** | **P0 (Wajib)** | Rilis MVP | Unggah foto (dikompresi klien menjadi thumbnail `<=30 KB`, tidak menyimpan foto asli), draf wajib ditinjau/diedit pengguna sebelum simpan, enkripsi key AES-256-GCM, batas 30 scan/hari, cache SHA-256 |
| **F5** | **Ringkasan Hari Ini ("Label Gizi")** | **P0 (Wajib)** | Rilis MVP | Sisa / lebih kalori (tidak pernah negatif; tampil `"lebih X kkal"`), bar makronutrien P/K/L, progres 5 **Slot Makan** real-time |
| **F6** | **Favorit 1-Ketuk & Riwayat 7/30 Hari** | **P1 (Tinggi)** | Rilis MVP | Simpan menu favorit, grafik tren kalori 7/30 hari, hari tanpa catatan ditandai `"tidak dicatat"` (tidak dihitung 0 dalam rata-rata) |
| **F7** | **Timbang Berat & Saran Penyesuaian Mingguan** | **P1 (Tinggi)** | Rilis MVP | Input berat pagi desimal koma (`55,4 kg`), grafik tren 7 hari, mesin **Suggestion** (`+150` / `-150 kkal` jika syarat >=3 timbang per periode 7 hari & cooldown 14 hari terpenuhi) |
| **F8** | **Pengaturan Profil, BYOK Key, Ekspor CSV & Hapus Akun** | **P1 (Tinggi)** | Rilis MVP | Ganti model Gemini, uji/simpan/hapus API key terenkripsi, notifikasi privasi Gemini free tier, ekspor CSV lengkap, hapus permanen akun |
| **F9** | **Halaman Publik SEO & AI-SEO (`/`, `/tentang`, `llms.txt`)** | **P2 (Sedang)** | Rilis MVP | Landing page responsif publik saat belum masuk, JSON-LD, sitemap, robots, `llms.txt`; halaman `/` otomatis menampilkan dasbor **Hari Ini** setelah autentikasi |

---

## 3. Target Performa

| Metrik | Target Teknis | Cara Pengukuran |
|---|---|---|
| **Pencarian Makanan Lokal (`FoodReference` + `Favorite` + riwayat)** | **`< 100 ms`** (p95 di klien) | IndexedDB + in-memory prefix/token index di benchmark Vitest & DevTools Performance |
| **First Contentful Paint (FCP) / LCP di 4G** | **`<= 2,5 detik`** | Lighthouse & Playwright timing pada halaman publik `/` dan dasbor terautentikasi |
| **Cumulative Layout Shift (CLS)** | **`< 0,05` (mendekati `0`)** | Dimensi tetap eksplisit, `tabular-nums`, font fallback terukur, cek via Playwright |
| **Responsivitas Tulis Catat Makan (Optimistic / Offline)** | **`< 50 ms`** terasa instan | Mutasi lokal IndexedDB segera memutakhirkan UI sebelum sinkronisasi latar belakang |
| **Timeout Estimasi AI Gemini** | **`<= 30 detik`** (+ maks 1x retry) | `AbortSignal.timeout(30_000)` + cache hash gambar SHA-256 di server |
| **Ukuran Thumbnail Disimpan** | **`<= 30 KB`** (WebP 480px) | Validasi ukuran payload server (`<= 40 KB` terenkode base64/data URL) & kompresi Canvas di klien |

---

## 4. Batasan Sistem

1. **Offline-First PWA:**
   - Aplikasi harus dapat dipasang (*installable PWA* dengan manifest + ikon lengkap + Service Worker).
   - App shell, kamus makanan lokal, **Profile**, **Target**, **Favorite**, dan catatan **Meal** 30 hari terakhir di-cache di IndexedDB.
   - Pencatatan makanan, hapus makanan, dan pencatatan **WeighIn** tetap berfungsi saat luring lewat **OutboxMutation** berbekal `clientId` UUID yang idempoten.
   - Fitur **Foto AI (Gemini)** mensyaratkan koneksi internet dan API key Gemini aktif milik pengguna; saat luring tombol Scan AI dinonaktifkan dengan pesan status yang jelas.
2. **$0 Biaya Tetap Developer (100% Free Tier):**
   - **Hosting & Build:** Vercel Hobby Tier (`$0/bulan`), Server Actions / Route Handlers Serverless Node.js (`maxDuration <= 60s`).
   - **Basis Data:** Neon PostgreSQL Free Tier (`$0/bulan`, serverless HTTP driver `@neondatabase/serverless`, tanpa pool persisten mahal).
   - **Kecerdasan Buatan (AI):** Pola BYOK menggunakan Google Gemini API Free Tier milik masing-masing pengguna (`gemini-3.8-flash` / `gemini-3.5-flash-lite` atau model aktif setara).
3. **Privasi & Keamanan Ketat:**
   - **Foto asli dilarang keras disimpan** di server maupun database; hanya thumbnail WebP kecil (`<=30 KB`) untuk memori visual pengguna.
   - **Draft AI dilarang disimpan otomatis** sebelum pengguna menekan konfirmasi simpan.
   - API key Gemini pengguna dienkripsi di server menggunakan **AES-256-GCM** dan tidak pernah dikirim kembali dalam bentuk mentah ke browser.
   - Seluruh query data milik user wajib memakai `userId` dari sesi server Better Auth terverifikasi.
4. **Non-Goals (Tetap Dilarang):**
   - Tidak ada pelacak air minum, detak jantung (BPM), jadwal workout/latihan beban, forum sosial, daftar belanja, atau *barcode scanner* kemasan pabrikan.

---

## 5. Feature Utama & Spesifikasi Rumus

### 5.1 Rumus Target Harian (`src/domain/target.ts`)
- **Umur (`age`)**: dihitung presisi dari `birthDate` terhadap `today` (`YYYY-MM-DD`) dengan memperhitungkan bulan dan tanggal lahir.
- **BMR (Mifflin-St Jeor):**
  - Laki-laki (`male`): `(10 * weightKg) + (6.25 * heightCm) - (5 * age) + 5`
  - Perempuan (`female`): `(10 * weightKg) + (6.25 * heightCm) - (5 * age) - 161`
- **TDEE**: `BMR * activity` (faktor aktivitas: `1.2`, `1.375`, `1.55`, `1.725`).
- **Target Kalori**: `Math.round(TDEE + surplusKcal)` (dibulatkan per gram/kkal menjadi bilangan bulat).
- **Pembagian Makronutrien:**
  - `proteinG = Math.round(1.8 * weightKg)` (1 g protein = 4 kkal)
  - `fatG = Math.round((kcal * 0.25) / 9)` (1 g lemak = 9 kkal)
  - `carbsG = Math.round((kcal - proteinG * 4 - fatG * 9) / 4)` (1 g karbohidrat = 4 kkal)
- **Uji Kebenaran Wajib (Fixture PRD):** `male, usia 22 tahun, tinggi 175 cm, berat 55 kg, aktivitas 1.55, surplus +300` -> `2.690 kkal`, `Protein 99 g`, `Lemak 75 g`, `Karbohidrat 405 g`.

### 5.2 Pembagian 5 Slot Makan (`src/domain/summary.ts`)
Default proporsi resmi (dapat diatur ulang oleh pengguna asalkan total = 100%):
1. `sarapan`: **25%**
2. `camilan_pagi`: **10%**
3. `makan_siang`: **30%**
4. `camilan_sore`: **10%**
5. `makan_malam`: **25%**

Aturan penjumlahan pembulatan: sisa pembulatan ditambahkan ke slot terbesar (`makan_siang`) agar total target 5 slot selalu sama persis dengan target `kcal` harian.

### 5.3 Mesin Saran Berat Mingguan (`src/domain/trend.ts`)
- Mengelompokkan **WeighIn** berdasarkan tanggal lokal IANA ke jendela 7 hari terbaru vs 7 hari sebelumnya.
- Syarat minimum evaluasi: minimal **3 catatan WeighIn** di masing-masing periode 7 hari (sekarang & sebelumnya), serta **minimal 14 hari** sejak pembaruan **Target** terakhir (*cooldown*).
- **Kondisi Kalori Kurang Konsisten:** Jika rata-rata asupan 7 hari terakhir `< 90%` dari **Target**, sistem **tidak menyarankan kenaikan kalori**, melainkan menyarankan *"Fokus penuhi target makan dulu (rata-rata asupan masih di bawah 90% target)."*
- Jika asupan >= 90% target dan selisih rata-rata berat mingguan:
  - Naik `< 0,1 kg/minggu` (stagnan pada surplus): sarankan **`+150 kkal`**.
  - Naik `> 0,6 kg/minggu` (surplus berlebih): sarankan **`-150 kkal`**.
  - Di rentang `0,1 - 0,6 kg/minggu`: status **`on_track`** (tetap pertahankan target).

---

## 6. Activity Diagram

```mermaid
flowchart TD
    Start([Pengguna Buka NALAR]) --> CheckSession{Sesi & Invite Terverifikasi?}
    CheckSession -- Belum --> Landing[Tampil Landing Page / Masuk / Daftar]
    Landing --> AuthSubmit[Daftar Email + INVITE_CODE atau OAuth Google]
    AuthSubmit --> CheckInvite{Invite Valid?}
    CheckInvite -- Tidak --> RejectInvite[Tolak & Tampil Pesan Error Jelas]
    CheckInvite -- Ya --> CheckProfile{Profile Sudah Ada?}
    CheckProfile -- Belum --> Mulai["/mulai: Isi Biometrik -> Hitung Target"]
    Mulai --> SaveProfile[(Simpan Profile & Target Awal)]
    CheckProfile -- Sudah --> Dashboard
    CheckSession -- Sudah --> Dashboard["/ : Dasbor Hari Ini (Label Gizi + 5 Slot)"]

    Dashboard --> ChooseAction{Pilih Aksi}

    ChooseAction -- "Catat Manual / Cari Lokal (<100ms)" --> LocalSearch[Ketik Query di IndexedDB Catalog + Favorit]
    LocalSearch --> EditItems[Pilih & Sesuaikan Porsi MealItem]
    EditItems --> CheckOnline1{Perangkat Online?}
    CheckOnline1 -- Ya --> SyncDirect[POST /api/meals via clientId]
    CheckOnline1 -- Offline --> QueueOutbox[Simpan ke IndexedDB + OutboxMutation]
    QueueOutbox --> WaitOnline[Tunggu Event Online / SW Sync -> Replay Idempoten]
    SyncDirect --> UpdateUI[Mutakhirkan Label Gizi & 5 Slot]
    WaitOnline --> UpdateUI

    ChooseAction -- "Scan Foto AI" --> CheckOnline2{Online & Ada API Key BYOK?}
    CheckOnline2 -- Tidak --> BlockAI[Nonaktifkan Scan AI + Arahkan ke Pencarian Lokal / Pengaturan]
    CheckOnline2 -- Ya --> Compress[Kompres Foto di Browser -> Upload <=4MB & Thumbnail <=30KB WebP]
    Compress --> ServerAI[Server: Cek Limit 30/hari + SHA-256 ScanCache + Dekripsi AES-256-GCM + Panggil Gemini]
    ServerAI --> DraftScreen["/catat/draf: Tampil Draft & Tag 'Cek porsinya'"]
    DraftScreen --> UserReview{User Konfirmasi Simpan?}
    UserReview -- Batal --> DiscardDraft[Buang Draft Tanpa Menyimpan ke DB]
    UserReview -- Konfirmasi --> SyncDirect

    ChooseAction -- "Timbang Pagi (/berat)" --> LogWeight[Input Berat Koma -> POST /api/weigh-ins / Outbox]
    LogWeight --> CalcTrend[Evaluasi Tren 7 Hari vs Target & Asupan]
    CalcTrend --> ShowSuggestion{Ada Saran +150 / -150 kkal?}
    ShowSuggestion -- Ya --> ApplyTarget[Pengguna Klik Terapkan Target Baru]
    ShowSuggestion -- Tidak --> DoneWeight[Tampil Status Tren]
```

---

## 7. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    user {
        text id PK
        text name
        text email UK
        boolean email_verified
        text image
        boolean invite_verified
        timestamp created_at
        timestamp updated_at
    }

    session {
        text id PK
        timestamp expires_at
        text token UK
        text user_id FK
    }

    account {
        text id PK
        text account_id
        text provider_id
        text user_id FK
    }

    profile {
        text user_id PK, FK
        integer height_cm
        numeric start_weight_kg
        text birth_date
        text sex
        numeric activity
        integer surplus_kcal
        text timezone
        jsonb slot_split
        timestamp updated_at
    }

    ai_credential {
        text user_id PK, FK
        text ciphertext
        text iv
        text tag
        text key_last4
        text preferred_model
        timestamp updated_at
    }

    target {
        text id PK
        text user_id FK
        text effective_date
        integer kcal
        integer protein_g
        integer carbs_g
        integer fat_g
        text reason
        timestamp created_at
    }

    meal {
        text id PK
        text user_id FK
        text client_id UK
        timestamp eaten_at
        text local_date
        text timezone
        text slot
        text source
        text thumbnail
        jsonb ai_raw
        timestamp created_at
        timestamp updated_at
    }

    meal_item {
        text id PK
        text meal_id FK
        text name
        text portion_text
        numeric grams
        integer kcal
        integer protein_g
        integer carbs_g
        integer fat_g
        text confidence
    }

    favorite {
        text id PK
        text user_id FK
        text name
        text default_slot
        integer total_kcal
        jsonb items
        timestamp created_at
    }

    weigh_in {
        text id PK
        text user_id FK
        text client_id UK
        text local_date
        numeric weight_kg
        timestamp recorded_at
    }

    scan_cache {
        text image_hash PK
        text model
        jsonb result
        timestamp expires_at
        timestamp created_at
    }

    user ||--o{ session : "memiliki"
    user ||--o{ account : "tertaut"
    user ||--o| profile : "mempunyai"
    user ||--o| ai_credential : "menyimpan kunci BYOK"
    user ||--o{ target : "menetapkan riwayat"
    user ||--o{ meal : "mencatat"
    meal ||--|{ meal_item : "tersusun atas"
    user ||--o{ favorite : "menyimpan template"
    user ||--o{ weigh_in : "mencatat timbang"
```
