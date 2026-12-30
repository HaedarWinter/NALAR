# NALAR (Nutrisi dan Nalar)

Istilah domain tunggal untuk seluruh dokumen, basis data, tipe TypeScript, dan antarmuka pengguna NALAR.

## Bahasa Domain

**Profile**:
Data biologis dasar pengguna berupa tanggal lahir, jenis kelamin biologis, tinggi badan (cm), berat awal (kg), tingkat aktivitas, **Surplus Kalori** awal, zona waktu IANA, dan pembagian porsi lima **Slot Makan**.
_Avoid_: UserBio, BodyStats, AccountSettings

**BMR**:
Laju metabolik basal harian dalam kilokalori yang dihitung dari **Profile** menggunakan rumus Mifflin-St Jeor dan umur saat hari perhitungan.
_Avoid_: BasalRate, RestingCalories

**TDEE**:
Total kebutuhan energi harian dalam kilokalori hasil perkalian **BMR** dengan faktor aktivitas fisik pengguna.
_Avoid_: Maintenance, DailyBurn

**Surplus Kalori** (`surplusKcal`):
Penambahan atau pengurangan energi harian di atas **TDEE** untuk mencapai tujuan berat badan, default +300 kkal untuk bulking bersih.
_Avoid_: CalorieDelta, ExtraKcal, BulkingOffset

**Target**:
Kebutuhan harian resmi berupa angka bulat kilokalori serta gram protein, lemak, dan karbohidrat yang berlaku efektif per tanggal tertentu.
_Avoid_: Goal, Quota, Budget

**Slot Makan** (`slot`):
Salah satu dari lima jendela makan harian resmi beserta bobot targetnya: `sarapan` (25%), `camilan_pagi` (10%), `makan_siang` (30%), `camilan_sore` (10%), dan `makan_malam` (25%).
_Avoid_: MealType, Category, Bucket, Window

**Meal**:
Satu peristiwa makan yang tercatat pada tanggal lokal tertentu milik pengguna, terhubung ke satu **Slot Makan**, memuat nol atau lebih **MealItem**, dan dapat menyertakan satu thumbnail ringkas.
_Avoid_: Log, FoodEntry, Record

**MealItem**:
Satu komponen makanan atau minuman di dalam **Meal** yang menyimpan nama makanan, teks porsi, gramasi, kilokalori, gram protein, gram karbohidrat, gram lemak, dan tingkat keyakinan estimasi.
_Avoid_: Dish, Ingredient, FoodRow

**Draft**:
Hasil estimasi AI sementara yang belum disimpan ke riwayat **Meal** sebelum ditinjau dan dikonfirmasi pengguna.
_Avoid_: PendingMeal, TempScan, SuggestionMeal

**Favorite**:
Template makanan atau satu set **MealItem** yang disimpan pengguna untuk pencatatan ulang satu ketukan.
_Avoid_: Preset, SavedTemplate, Bookmark

**FoodReference**:
Entri kamus gizi lokal yang tersedia luring untuk pencarian cepat makanan Indonesia dan konversi porsi gramasi menjadi makronutrien.
_Avoid_: MasterFood, NutritionCatalogRow

**WeighIn**:
Catatan berat badan pagi hari pengguna dalam kilogram per tanggal lokal dengan ketelitian satu angka desimal.
_Avoid_: WeightLog, BodyWeight, CheckIn

**Suggestion**:
Rekomendasi penyesuaian **Target** kalori berdasarkan tren rata-rata **WeighIn** dua periode tujuh hari dan tingkat konsistensi asupan harian.
_Avoid_: Recommendation, AutoAdjust, Insight

**OutboxMutation**:
Antrean mutasi lokal di perangkat pengguna saat luring yang disinkronkan secara idempoten ke server ketika koneksi pulih menggunakan pengenal klien unik.
_Avoid_: OfflineQueueItem, SyncJob

**Demo Account**:
Akun sandbox bersama untuk pengunjung portofolio yang aktif otomatis dengan data contoh empat belas hari (**Meal**, **Favorite**, **WeighIn**), dapat di-reset ulang, dan terkunci dari penghapusan akun serta perubahan kredensial.
_Avoid_: GuestUser, TestAccount, PreviewProfile
