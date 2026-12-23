# Desain — NALAR: "Label Gizi"

Ide: tampilan diambil dari tabel Informasi Nilai Gizi di kemasan. Angka besar, garis tebal-tipis yang punya fungsi, mudah dibaca sekilas sambil makan. Berani hanya di label itu; sisanya tenang.

## Warna (mode terang)
| Token | Hex | Pakai |
|---|---|---|
| `ink` | `#14201A` | Teks, garis tebal, tombol utama |
| `paper` | `#FFFFFF` | Label, sheet, input |
| `mist` | `#EEF1EC` | Latar halaman |
| `line` | `#C9D1C8` | Garis tipis, border |
| `muted` | `#56635B` | Teks sekunder |
| `turmeric` | `#F2B705` | Isi bar kalori, tombol Catat (teks `ink`) |
| `protein` | `#8A2E5C` | Bar protein |
| `carbs` | `#8F5B00` | Bar karbo |
| `fat` | `#1F6680` | Bar lemak |
| `danger` | `#B3361B` | Error, hapus |

Warna tidak boleh jadi satu-satunya penanda; selalu ada nama dan angka.

## Tipografi: Archivo (satu keluarga, variable width)
| Peran | Ukuran / tinggi | Berat | Lebar |
|---|---|---|---|
| Angka utama | 72/72 | 800 | 75% |
| Judul layar | 28/32 | 800 | 100% |
| Judul bagian | 20/28 | 700 | 100% |
| Isi | 16/24 | 400 | 100% |
| Keterangan | 14/20 | 500 | 100% |

Angka selalu `tabular-nums`, rata kanan di baris nutrisi. Huruf kalimat biasa, tanpa label kapital semua.

## Garis, jarak, bentuk
- Garis 8px `ink`: di bawah angka utama. 3px: antar bagian. 1px `line`: antar baris.
- Label Hari Ini: `paper`, border 2px `ink`, radius 0.
- Tombol dan input radius 6px, tinggi 48px. Sheet radius 16px di atas.
- Jarak kelipatan 4. Lebar konten 480px di HP; desktop dua kolom (label kiri, makan kanan), maks 960px.
- Tanpa shadow, kecuali sheet.

## Sketsa Hari Ini
```
┌──────────────────────────┐
│ Hari ini      Sel, 22 Des│
│ Masih kurang             │
│ 1.240 kkal               │
│ ████████████░░░░░░       │
│ 1.450 dari 2.690         │
│ ████████████████████████ │  garis 8px
│ Protein     52 / 99 g    │
│ Karbo     210 / 405 g    │
│ Lemak       41 / 75 g    │
└──────────────────────────┘
  Sarapan            620
  Camilan pagi   isi ±270
  Makan siang        830
            [ Catat makan ]
```

## Komponen
- Tombol utama: bg `ink`, teks putih. Sekunder: border 2px `ink`.
- Fokus: outline 3px `ink`, offset 2px. Di atas `ink`, pakai `turmeric`.
- Semua elemen punya state hover, fokus, disabled, loading. Semua daftar punya empty state.
- Target sentuh minimal 44px. Hormati safe area iPhone. Input minimal 16px agar iOS tidak zoom.

## Gerak
Satu momen saja: setelah menyimpan, bar terisi dari nilai lama ke baru (400ms). Hormati `prefers-reduced-motion`.

## Tulisan
Santai tapi jelas, sapa "kamu". Tombol menyebut aksinya: "Simpan makan", lalu notifikasi "Makan tersimpan". Error menyebut masalah dan jalan keluarnya: "API key ditolak. Cek di Saya → API key." Tagline `CALORIES · NUTRITION · PROGRESS` hanya di layar masuk.

## Anti-slop (cek sebelum selesai)
- [ ] Tanpa gradient, glassmorphism, emoji sebagai ikon
- [ ] Tanpa grid kartu seragam berbayang
- [ ] Tanpa eyebrow kapital di tiap judul
- [ ] Tanpa animasi fade-up di tiap bagian
- [ ] Tanpa kalimat pemasaran kosong di dalam app
- [ ] Hanya token di atas

## Token
```css
@theme {
  --color-ink: #14201A;
  --color-paper: #FFFFFF;
  --color-mist: #EEF1EC;
  --color-line: #C9D1C8;
  --color-muted: #56635B;
  --color-turmeric: #F2B705;
  --color-protein: #8A2E5C;
  --color-carbs: #8F5B00;
  --color-fat: #1F6680;
  --color-danger: #B3361B;
  --radius-base: 6px;
  --font-sans: "Archivo", system-ui, sans-serif;
}
```
