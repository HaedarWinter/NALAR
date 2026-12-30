import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  Flame,
  KeyRound,
  Scale,
  Smartphone,
  Sparkles,
  Utensils,
  WifiOff,
} from "lucide-react"
import { NalarLogo } from "@/components/nalar-logo"

export const metadata: Metadata = {
  title: "Panduan Pemula & Takaran Porsi Makanan",
  description:
    "Panduan praktis membaca kalori dan gizi untuk pemula, perkiraan takaran centong/potong masakan Indonesia, cara pasang NALAR di HP, serta tutorial membuat kunci Google Gemini gratis.",
  alternates: { canonical: "/panduan" },
}

const guideFaqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Bagaimana cara menakar porsi makanan tanpa timbangan dapur?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Gunakan ukuran rumah tangga: 1 centong nasi sekitar 100-150 gram, 1 potong dada atau paha ayam seukuran telapak tangan sekitar 120-150 gram, dan 1 sendok makan minyak tumisan sekitar 120 kkal. Di NALAR kamu tinggal pilih pengali setengah, satu, atau dua porsi.",
      },
    },
    {
      "@type": "Question",
      name: "Apakah NALAR bisa untuk menurunkan atau menjaga berat badan?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Bisa. Saat mengatur profil di halaman Mulai atau Saya, pilih tujuan Turun berat, Jaga berat stabil, atau Naik berat & otot. Target kalori dan saran mingguan NALAR akan menyesuaikan tujuanmu.",
      },
    },
    {
      "@type": "Question",
      name: "Bagaimana cara mendapatkan kunci Google Gemini gratis untuk foto makanan?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Buka aistudio.google.com memakai akun Google biasa, pilih Get API key, lalu klik Create API key. Salin kunci yang muncul dan tempelkan ke menu Saya -> Kunci Google Gemini di NALAR.",
      },
    },
  ],
}

const portionRows = [
  { food: "Nasi putih", household: "1 centong penuh / 1 mangkok kecil", kcal: "±195 kkal", tip: "Setengah piring biasa rata-rata 150g" },
  { food: "Lauk ayam atau ikan", household: "1 potong seukuran telapak tangan", kcal: "±185–260 kkal", tip: "Tanpa tepung/kulit lebih rendah lemak" },
  { food: "Tempe atau tahu", household: "2 potong kotak sedang", kcal: "±165–190 kkal", tip: "Sumber protein ekonomis tiap makan" },
  { food: "Telur ayam", household: "1 butir rebus / ceplok", kcal: "±78–110 kkal", tip: "Goreng menambah ~30 kkal dari minyak" },
  { food: "Minyak, margarin, atau santan", household: "1 sendok makan penuh", kcal: "±120 kkal", tip: "Sering luput terhitung pada tumisan & kuah" },
]

export default function PanduanPage() {
  return (
    <div className="min-h-screen bg-mist text-ink flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideFaqJsonLd) }}
      />

      <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur-xs border-b border-line">
        <div className="mx-auto flex h-16 max-w-[960px] items-center justify-between px-4 sm:px-6">
          <NalarLogo href="/" size="md" />
          <div className="flex items-center gap-2">
            <Link
              href="/tentang"
              className="hidden sm:inline-flex items-center min-h-[40px] px-3.5 text-sm font-semibold text-muted hover:text-ink rounded-full"
            >
              Privasi Data
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 min-h-[42px] px-4 text-sm font-bold text-ink bg-mist border border-line hover:border-violet rounded-full transition-colors"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Kembali ke App</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[960px] px-4 py-8 sm:px-6 space-y-6">
        {/* Intro & Quick Jump Pills */}
        <section className="hero-lavender border border-line rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="space-y-2 max-w-[68ch]">
            <h1 className="type-section-title sm:text-[32px] text-ink">
              Panduan Pemula NALAR
            </h1>
            <p className="text-base text-muted leading-relaxed">
              Baru pertama kali mencatat makanan? Halaman ini menjelaskan arti angka di NALAR dengan bahasa sehari-hari, cara menakar porsi warung atau rumahan tanpa timbangan, sampai langkah pasang di HP dan pakai foto otomatis.
            </p>
          </div>

          <nav aria-label="Daftar isi panduan" className="flex flex-wrap gap-2">
            {[
              { href: "#nutrisi", label: "1. Arti Kalori & Gizi" },
              { href: "#tujuan", label: "2. Turun / Jaga / Naik Berat" },
              { href: "#porsi", label: "3. Takaran Tanpa Timbangan" },
              { href: "#install", label: "4. Pasang di HP & Offline" },
              { href: "#gemini", label: "5. Ambil Kunci Gemini Gratis" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex items-center min-h-[38px] px-4 rounded-full bg-paper border border-line text-xs sm:text-sm font-bold text-ink hover:border-violet transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </section>

        {/* Section 1: Kalori & Makro dalam bahasa awam */}
        <section id="nutrisi" className="bento-card p-6 sm:p-7 space-y-4 scroll-mt-20">
          <div className="flex items-center gap-2.5 pb-3 border-b border-line">
            <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-tint-coral text-coral">
              <Flame className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="type-card-title text-ink">1. Mengenal Kalori & Zat Gizi Utama</h2>
              <p className="text-xs text-muted">Bayangkan tubuhmu seperti kendaraan sehari-hari</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-tint-coral p-4 space-y-1">
              <p className="text-sm font-extrabold text-ink">Kalori (kkal) = Bensin Harian</p>
              <p className="text-xs leading-relaxed text-muted">
                Total tenaga yang masuk dari semua makanan dan minumanmu hari itu. Jika pas dengan target, berat tubuh bergerak sesuai rencana.
              </p>
            </div>
            <div className="rounded-2xl bg-tint-amber p-4 space-y-1">
              <p className="text-sm font-extrabold text-ink">Protein (g) = Batu Bata Otot</p>
              <p className="text-xs leading-relaxed text-muted">
                Membantu membentuk serta memperbaiki otot dan membuatmu kenyang lebih tahan lama. Banyak di ayam, telur, ikan, tempe, tahu, dan susu.
              </p>
            </div>
            <div className="rounded-2xl bg-tint-lavender p-4 space-y-1">
              <p className="text-sm font-extrabold text-ink">Karbohidrat (g) = Tenaga Gerak</p>
              <p className="text-xs leading-relaxed text-muted">
                Sumber energi tercepat untuk berpikir, bekerja, dan berolahraga. Didapat dari nasi, roti, kentang, ubi, mie, oat, dan buah.
              </p>
            </div>
            <div className="rounded-2xl bg-tint-mint p-4 space-y-1">
              <p className="text-sm font-extrabold text-ink">Lemak (g) = Penjaga Keseimbangan Tubuh</p>
              <p className="text-xs leading-relaxed text-muted">
                Penting untuk penyerapan vitamin dan kesehatan hormon. Secukupnya dari alpukat, kuning telur, kacang, ikan, dan minyak masakan.
              </p>
            </div>
          </div>
        </section>

        {/* Section 2: 3 Goals & Weekly weigh-in */}
        <section id="tujuan" className="bento-card p-6 sm:p-7 space-y-4 scroll-mt-20">
          <div className="flex items-center gap-2.5 pb-3 border-b border-line">
            <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-tint-sky text-sky">
              <Scale className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="type-card-title text-ink">2. Pilih Tujuan & Cara Baca Timbangan</h2>
              <p className="text-xs text-muted">Tidak harus menebak sendirian — timbanganmu membimbing target</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="rounded-2xl border border-line bg-mist/60 p-4 space-y-1.5">
              <p className="text-sm font-extrabold text-ink">Turun berat badan</p>
              <p className="text-xs font-semibold text-coral tabular-nums">Target -350 kkal/hari</p>
              <p className="text-xs text-muted leading-relaxed">
                Menurunkan berat pelan sekitar 0,2–0,6 kg per minggu tanpa kelaparan ekstrem.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-mist/60 p-4 space-y-1.5">
              <p className="text-sm font-extrabold text-ink">Jaga berat stabil</p>
              <p className="text-xs font-semibold text-sky tabular-nums">Target seimbang (±0 kkal)</p>
              <p className="text-xs text-muted leading-relaxed">
                Cocok bila berat badanmu sudah nyaman dan ingin menjaga pola makan teratur.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-mist/60 p-4 space-y-1.5">
              <p className="text-sm font-extrabold text-ink">Naik berat & otot</p>
              <p className="text-xs font-semibold text-leaf tabular-nums">Target +300 kkal/hari</p>
              <p className="text-xs text-muted leading-relaxed">
                Membantu menaikkan berat bersih 0,1–0,5 kg per minggu sambil latihan beban.
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-ink bg-tint-amber/60 border border-amber/35 rounded-2xl p-4">
            <strong className="font-bold">Tips menimbang:</strong> Timbanglah pada waktu yang sama di pagi hari setelah buang air kecil dan sebelum sarapan. Berat tubuh bisa naik-turun 0,5 kg dalam sehari akibat air atau sisa makanan, jadi NALAR selalu membandingkan <strong className="font-bold">rata-rata 7 hari</strong> agar hasilnya tenang dan akurat.
          </p>
        </section>

        {/* Section 3: Takaran Porsi Awam Tanpa Timbangan */}
        <section id="porsi" className="bento-card p-6 sm:p-7 space-y-4 scroll-mt-20">
          <div className="flex items-center gap-2.5 pb-3 border-b border-line">
            <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-tint-lime text-leaf">
              <Utensils className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="type-card-title text-ink">3. Takaran Porsi Tanpa Timbangan Dapur</h2>
              <p className="text-xs text-muted">Cukup pakai ukuran centong, telapak tangan, dan sendok makan</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-muted">
                  <th className="py-2.5 pr-4 font-bold">Makanan</th>
                  <th className="py-2.5 pr-4 font-bold">Ukuran Sehari-hari</th>
                  <th className="py-2.5 pr-4 font-bold">Perkiraan</th>
                  <th className="py-2.5 font-bold">Catatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {portionRows.map((row) => (
                  <tr key={row.food}>
                    <td className="py-3 pr-4 font-bold text-ink">{row.food}</td>
                    <td className="py-3 pr-4 text-ink">{row.household}</td>
                    <td className="py-3 pr-4 font-bold text-violet-deep tabular-nums whitespace-nowrap">{row.kcal}</td>
                    <td className="py-3 text-xs text-muted">{row.tip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted">
            Di kolom <strong className="text-ink">Catat cepat</strong> atau panel <strong className="text-ink">Edit</strong>, kamu cukup tekan tombol porsi <strong className="text-ink">½, 1, 1½, atau 2 porsi</strong> agar angka terhitung otomatis.
          </p>
        </section>

        {/* Section 4: Install PWA & Offline Mode */}
        <section id="install" className="bento-card p-6 sm:p-7 space-y-4 scroll-mt-20">
          <div className="flex items-center gap-2.5 pb-3 border-b border-line">
            <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-tint-lavender text-violet">
              <Smartphone className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="type-card-title text-ink">4. Pasang di Layar Utama HP & Pakai Tanpa Sinyal</h2>
              <p className="text-xs text-muted">Buka langsung dari layar depan seperti aplikasi biasa</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-line bg-mist/60 p-4 space-y-2">
              <p className="text-sm font-extrabold text-ink">HP Android (Google Chrome)</p>
              <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-ink">
                <li>Buka situs NALAR di Chrome lalu ketuk tombol <strong className="font-bold">titik tiga (⋮)</strong> di pojok kanan atas.</li>
                <li>Pilih <strong className="font-bold">Tambahkan ke Layar Utama</strong> atau <strong className="font-bold">Install app</strong>.</li>
                <li>Ketuk <strong className="font-bold">Pasang</strong>. Ikon daun ungu NALAR langsung muncul di layarmu.</li>
              </ol>
            </div>

            <div className="rounded-2xl border border-line bg-mist/60 p-4 space-y-2">
              <p className="text-sm font-extrabold text-ink">iPhone / iPad (Safari)</p>
              <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-ink">
                <li>Buka situs NALAR di browser <strong className="font-bold">Safari</strong> (bukan browser dalam aplikasi chat).</li>
                <li>Ketuk ikon <strong className="font-bold">Bagikan (kotak dengan panah ke atas)</strong> di bagian bawah.</li>
                <li>Pilih <strong className="font-bold">Tambahkan ke Layar Utama</strong> lalu tekan <strong className="font-bold">Tambah</strong>.</li>
              </ol>
            </div>
          </div>

          <p className="flex items-start gap-2.5 text-xs sm:text-sm text-ink bg-tint-sky/70 rounded-2xl p-4">
            <WifiOff className="size-4 text-sky shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="font-bold">Sedang di tempat minim sinyal?</strong> Kamu tetap bisa mencari menu Indonesia, menyimpan makanan, dan mencatat timbangan seperti biasa. NALAR menyimpannya di HP-mu dan mengirimkannya otomatis ketika koneksi internet kembali tersambung.
            </span>
          </p>
        </section>

        {/* Section 5: Step-by-step Google Gemini Key & Photo Scan */}
        <section id="gemini" className="bento-card p-6 sm:p-7 space-y-5 scroll-mt-20">
          <div className="flex items-center gap-2.5 pb-3 border-b border-line">
            <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-tint-lavender text-violet">
              <KeyRound className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="type-card-title text-ink">5. Cara Ambil Kunci Google Gemini Gratis (Opsional)</h2>
              <p className="text-xs text-muted">Diperlukan hanya jika ingin memfoto piring makan untuk perkiraan kalori otomatis</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                num: "Langkah 1",
                title: "Buka Google AI Studio",
                desc: "Kunjungi aistudio.google.com lewat browser dan masuk dengan akun Gmail biasa milikmu.",
                uiPreview: "aistudio.google.com",
              },
              {
                num: "Langkah 2",
                title: "Ketuk Get API key",
                desc: "Di menu sebelah kiri atau halaman depan, pilih tombol bernama Get API key.",
                uiPreview: "Get API key ->",
              },
              {
                num: "Langkah 3",
                title: "Buat & Salin Kunci",
                desc: "Tekan Create API key, pilih proyek baru, lalu ketuk Copy pada kode berawalan AIzaSy...",
                uiPreview: "AIzaSy••••••••••",
              },
              {
                num: "Langkah 4",
                title: "Tempel di Halaman Saya",
                desc: "Buka tab Saya -> Kunci Google Gemini, tempel kuncimu, lalu tekan Simpan & Uji Koneksi.",
                uiPreview: "Aktif (••••1234)",
              },
            ].map((step) => (
              <div key={step.num} className="rounded-2xl border border-line bg-mist/60 p-4 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <span className="inline-flex rounded-full bg-tint-lavender px-2.5 py-0.5 text-[11px] font-extrabold text-violet-deep">
                    {step.num}
                  </span>
                  <h3 className="text-sm font-extrabold text-ink">{step.title}</h3>
                  <p className="text-xs text-muted leading-relaxed">{step.desc}</p>
                </div>
                <div className="rounded-xl bg-paper border border-line px-3 py-2 text-[11px] font-bold text-ink truncate">
                  {step.uiPreview}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-tint-lime p-4 flex items-start gap-2.5">
              <Camera className="size-4 text-leaf shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-ink">
                <p className="font-bold">Agar perkiraan foto lebih akurat:</p>
                <p className="text-muted mt-0.5">
                  Foto tegak dari atas piring di tempat terang, dan pisahkan lauk yang tertindih nasi supaya semua jenis makanan terlihat jelas.
                </p>
              </div>
            </div>
            <div className="rounded-2xl bg-tint-lavender p-4 flex items-start gap-2.5">
              <Sparkles className="size-4 text-violet shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs leading-relaxed text-ink">
                <p className="font-bold">Selalu cek hasil foto sebelum disimpan:</p>
                <p className="text-muted mt-0.5">
                  Hasil perkiraan selalu berhenti di halaman <strong className="text-ink">Tinjau Hasil Foto</strong> supaya kamu bisa membetulkan nama atau porsinya terlebih dahulu.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-line flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-leaf shrink-0" aria-hidden="true" />
              <span>Sudah punya akun dan siap mencoba langsung?</span>
            </p>
            <div className="flex items-center gap-2.5">
              <Link
                href="/saya"
                prefetch={false}
                className="inline-flex items-center min-h-[42px] px-4 text-xs sm:text-sm font-bold border border-line bg-paper text-ink rounded-full hover:border-violet"
              >
                Buka Pengaturan Saya
              </Link>
              <Link
                href="/"
                prefetch={false}
                className="inline-flex items-center gap-1.5 min-h-[42px] px-5 text-xs sm:text-sm font-bold bg-leaf text-paper rounded-full hover:brightness-95"
              >
                <span>Mulai Catat Sekarang</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
