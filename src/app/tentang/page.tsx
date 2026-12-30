import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { NalarLogo } from "@/components/nalar-logo"

export const metadata: Metadata = {
  title: "Tentang NALAR, Cara Hitung & Privasi",
  description:
    "Penjelasan sederhana tentang bagaimana NALAR menghitung target kalori harian, menjaga privasi foto dan kunci Google Gemini milikmu, serta tetap bekerja tanpa sinyal internet.",
  alternates: { canonical: "/tentang" },
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Bagaimana NALAR menghitung target kalori harian?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Kebutuhan energimu dihitung dari tinggi badan, berat badan, usia, jenis kelamin, aktivitas harian, serta target penambahan atau pemeliharaan berat menggunakan rumus Mifflin-St Jeor, lalu dibagi ke 5 waktu makan sehari.",
      },
    },
    {
      "@type": "Question",
      name: "Apakah foto makanan dan kunci Google Gemini milik pengguna aman?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Kunci Google Gemini pengguna dienkripsi di server dan tidak dikirim kembali ke browser. Foto makanan diperkecil di perangkat sebelum diproses, dan hasil estimasi selalu tampil sebagai draf untuk ditinjau terlebih dahulu.",
      },
    },
    {
      "@type": "Question",
      name: "Apakah NALAR tetap bisa dipakai tanpa koneksi internet?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Ya. Daftar menu makanan Indonesia, menu favorit, dan catatan 30 hari terakhir disimpan sementara di perangkat sehingga pencatatan tetap jalan saat offline lalu disinkronkan saat terhubung internet.",
      },
    },
  ],
}

export default function TentangPage() {
  return (
    <div className="min-h-screen bg-mist text-ink flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <header className="bg-paper/95 backdrop-blur-xs border-b border-line">
        <div className="mx-auto flex h-16 max-w-[820px] items-center justify-between px-4 sm:px-6">
          <NalarLogo href="/" size="md" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 text-sm font-bold text-ink hover:bg-mist rounded-full transition-colors"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Kembali</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[820px] px-4 py-8 sm:px-6 space-y-6">
        <article className="bento-card p-6 sm:p-8 space-y-6">
          <header className="pb-4 border-b border-line space-y-2">
            <h1 className="type-page-title text-ink">
              Tentang NALAR & Privasi Data
            </h1>
            <p className="text-base text-muted leading-relaxed">
              Penjelasan sederhana tentang cara NALAR menghitung target makanmu, menjaga kunci Google Gemini milikmu tetap aman, dan bekerja saat sinyal tidak stabil.
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="type-card-title text-ink">1. Cara Hitung Target Harian & 5 Waktu Makan</h2>
            <p className="text-base leading-relaxed text-ink">
              Perkiraan kebutuhan energimu dihitung dari tinggi badan, berat badan, usia, jenis kelamin, tingkat gerak harian, serta target penambahan atau pemeliharaan berat badan yang kamu pilih saat mendaftar (menggunakan rumus standar Mifflin-St Jeor).
            </p>
            <p className="text-sm leading-relaxed text-muted">
              Target itu otomatis dibagi ke lima waktu makan sehari: Sarapan (25%), Camilan pagi (10%), Makan siang (30%), Camilan sore (10%), dan Makan malam (25%). Pembagian persentase ini bisa kamu ubah kapan saja di menu Saya.
            </p>
          </section>

          <section className="space-y-2 pt-4 border-t border-line">
            <h2 className="type-card-title text-ink">2. Privasi Foto & Kunci Google Gemini</h2>
            <ul className="list-disc pl-5 space-y-2 text-base text-ink">
              <li>
                <strong className="font-bold">Kunci pribadimu aman:</strong> Kunci Google Gemini yang kamu masukkan di halaman Saya langsung dienkripsi di server dan tidak pernah dikirim ulang dalam bentuk asli ke browser.
              </li>
              <li>
                <strong className="font-bold">Foto asli tidak disimpan:</strong> Sebelum dikirim, foto diperkecil langsung di HP-mu menjadi gambar ringan supaya hemat kuota dan file asli tetap tinggal di perangkatmu.
              </li>
              <li>
                <strong className="font-bold">Kamu pegang kendali penuh:</strong> Perkiraan makanan dari foto selalu muncul sebagai draf terlebih dahulu supaya bisa kamu cek atau betulkan sebelum masuk catatan.
              </li>
            </ul>
          </section>

          <section className="space-y-2 pt-4 border-t border-line">
            <h2 className="type-card-title text-ink">3. Tetap Jalan Saat Sinyal Hilang</h2>
            <p className="text-base leading-relaxed text-ink">
              Daftar menu makanan Indonesia, menu favoritmu, dan riwayat catatan 30 hari terakhir ikut disimpan sementara di perangkatmu. Jika kamu sedang tidak punya koneksi internet, catatan baru dan timbangan tetap bisa kamu simpan terlebih dahulu lalu terkirim otomatis begitu sinyal kembali normal.
            </p>
          </section>

          <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">Siap mencatat makanan harianmu?</p>
            <div className="flex items-center gap-2.5">
              <Link
                href="/masuk"
                prefetch={false}
                className="inline-flex items-center justify-center min-h-[44px] px-5 text-sm font-bold border border-line rounded-full text-ink hover:bg-mist"
              >
                Masuk
              </Link>
              <Link
                href="/daftar"
                prefetch={false}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 text-sm font-bold bg-leaf text-paper rounded-full hover:brightness-95"
              >
                <span>Mulai Gratis</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      </main>
    </div>
  )
}
