import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  PieChart,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Utensils,
} from "lucide-react"
import { SparkWaveSvg } from "@/components/BentoMetrics"
import { GoogleMark, LandingAuthCard } from "@/components/LandingAuthCard"
import { NalarLogo } from "@/components/nalar-logo"
import { getSiteUrl } from "@/lib/site-url"
import { isGoogleAuthConfigured } from "@/server/auth-validation"

const siteUrl = getSiteUrl()

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "NALAR (Nutrisi dan Nalar)",
  applicationCategory: "HealthApplication",
  operatingSystem: "Web",
  inLanguage: "id",
  url: siteUrl,
  image: `${siteUrl}/og-image.png`,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "IDR",
  },
  description:
    "Aplikasi pencatat makanan harian dan pemantau kebutuhan kalori serta berat badan berbahasa Indonesia yang sederhana dan tetap bisa digunakan tanpa koneksi internet.",
}

const onboardingSteps = [
  {
    num: "01",
    title: "Masuk atau Google",
    desc: "Pilih akun Google atau daftar email hanya dalam beberapa detik.",
    icon: "google" as const,
  },
  {
    num: "02",
    title: "Buat akun & undangan",
    desc: "Isi kode undangan dari pengajak supaya akun pribadimu langsung aktif.",
    icon: "invite" as const,
  },
  {
    num: "03",
    title: "Lengkapi profil",
    desc: "Masukkan tinggi, berat badan, dan kebiasaan gerakmu untuk target otomatis.",
    icon: "profile" as const,
  },
  {
    num: "04",
    title: "Mulai mencatat",
    desc: "Buka halaman utama dan catat makanan pertamamu setiap hari.",
    icon: "done" as const,
  },
]

const sampleMeals = [
  {
    name: "Nasi Ayam Bakar",
    slot: "Makan siang",
    kcal: "520 kkal",
    tint: "bg-tint-amber",
    dot: "bg-amber",
  },
  {
    name: "Oatmeal & Pisang",
    slot: "Sarapan",
    kcal: "350 kkal",
    tint: "bg-tint-lime",
    dot: "bg-leaf",
  },
  {
    name: "Tahu Tempe & Sayur",
    slot: "Makan malam",
    kcal: "380 kkal",
    tint: "bg-tint-sky",
    dot: "bg-sky",
  },
]

const weeklyBars = [
  { day: "Sen", pct: 76, active: false },
  { day: "Sel", pct: 92, active: true },
  { day: "Rab", pct: 84, active: false },
  { day: "Kam", pct: 68, active: false },
  { day: "Jum", pct: 95, active: false },
  { day: "Sab", pct: 78, active: false },
  { day: "Min", pct: 64, active: false },
]

export function LandingPage() {
  const googleAuthEnabled = isGoogleAuthConfigured()
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Navbar */}
      <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur-xs border-b border-line/70">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-4 sm:px-6">
          <NalarLogo href="/" size="md" />

          <nav aria-label="Navigasi publik" className="hidden md:flex items-center gap-7 text-sm font-semibold text-muted">
            <a href="#beranda" className="text-ink font-bold border-b-2 border-leaf pb-0.5">
              Beranda
            </a>
            <a href="#fitur" className="hover:text-ink transition-colors">
              Fitur
            </a>
            <a href="#cara-kerja" className="hover:text-ink transition-colors">
              Cara Kerja
            </a>
            <Link href="/panduan" className="hover:text-ink transition-colors">
              Panduan Pemula
            </Link>
            <Link href="/tentang" className="hover:text-ink transition-colors">
              Tentang
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/masuk"
              prefetch={false}
              className="inline-flex items-center justify-center min-h-[42px] px-4 text-sm font-bold text-ink rounded-full hover:bg-mist focus-visible:outline-3 focus-visible:outline-violet"
            >
              Masuk
            </Link>
            <Link
              href="/daftar"
              prefetch={false}
              className="inline-flex items-center justify-center min-h-[42px] px-5 text-sm font-bold bg-leaf text-paper rounded-full hover:brightness-95 focus-visible:outline-3 focus-visible:outline-ink"
            >
              Mulai Gratis
            </Link>
          </div>
        </div>
      </header>

      <main id="beranda" className="flex-1">
        {/* Hero: Soft Lavender Gradient + Gentle White Curve Divider */}
        <section className="hero-lavender relative overflow-hidden pt-8 pb-16 sm:pt-10 sm:pb-20">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-[1.1fr_0.9fr] xl:grid-cols-[1.06fr_1.34fr_0.86fr] gap-6 lg:gap-7 items-center">
              {/* Left Hero Copy & CTAs */}
              <div className="space-y-4 md:col-start-1 md:row-start-1">
                <h1 className="type-hero text-ink">
                  Kenali pola makanmu. Mulai dari hal sederhana.
                </h1>

                <p className="text-sm sm:text-[15px] leading-relaxed text-muted max-w-[46ch] [text-wrap:pretty]">
                  Catat makanan harianmu, lihat perkiraan kalori dan gizinya, lalu pantau perubahan berat badan setiap minggu tanpa ribet.
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link
                    href="/daftar"
                    prefetch={false}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 text-sm sm:text-[15px] font-bold bg-leaf text-paper rounded-full hover:brightness-95 shadow-[0_8px_20px_-8px_rgba(63,131,27,0.55)] focus-visible:outline-3 focus-visible:outline-ink"
                  >
                    <span>Mulai Sekarang</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="#cara-kerja"
                    className="inline-flex items-center justify-center min-h-[46px] px-5 text-sm sm:text-[15px] font-bold bg-paper text-ink border border-line rounded-full hover:border-ink shadow-2xs focus-visible:outline-3 focus-visible:outline-violet"
                  >
                    Lihat Cara Kerja
                  </a>
                </div>

                <p className="flex items-center gap-2 text-xs font-semibold text-muted pt-1">
                  <ShieldCheck className="size-4 text-leaf shrink-0" aria-hidden="true" />
                  <span>Gratis untuk memulai · Data pribadi tetap milikmu</span>
                </p>
              </div>

              {/* Middle Floating Elevated NALAR Dashboard Preview */}
              <div
                aria-label="Pratinjau Tampilan NALAR"
                className="md:col-span-2 md:row-start-2 xl:col-span-1 xl:col-start-2 xl:row-start-1 bg-paper border border-line rounded-3xl p-4 sm:p-5 shadow-[0_22px_50px_-24px_rgba(63,51,148,0.28)] xl:-rotate-[1deg] xl:hover:rotate-0 transition-transform duration-300 space-y-4"
              >
                {/* Browser Dots + Mini Nav */}
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1" aria-hidden="true">
                      <span className="size-2.5 rounded-full bg-coral/70" />
                      <span className="size-2.5 rounded-full bg-amber/80" />
                      <span className="size-2.5 rounded-full bg-leaf/75" />
                    </div>
                    <NalarLogo size="sm" />
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <span className="rounded-full bg-ink text-paper px-2.5 py-1">Beranda</span>
                    <span className="rounded-full bg-mist text-muted px-2.5 py-1">Nutrisi</span>
                    <span className="rounded-full bg-mist text-muted px-2.5 py-1 hidden sm:inline">Riwayat</span>
                  </div>
                </div>

                {/* Inner Showcase Bento Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Calories Ring + Macro Progress */}
                  <div className="bg-mist/70 rounded-2xl p-3.5 space-y-3 border border-line/70">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-ink">Kalori Hari Ini</span>
                      <span className="text-xs font-semibold text-leaf-deep">Terukur</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="relative size-20 shrink-0 flex items-center justify-center">
                        <svg viewBox="0 0 80 80" className="size-20 -rotate-90" aria-hidden="true">
                          <circle cx="40" cy="40" r="32" fill="none" stroke="#E4E6F0" strokeWidth="8" />
                          <circle
                            cx="40"
                            cy="40"
                            r="32"
                            fill="none"
                            stroke="#5FB529"
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={2 * Math.PI * 32}
                            strokeDashoffset={2 * Math.PI * 32 * 0.46}
                          />
                        </svg>
                        <div className="absolute text-center leading-none">
                          <span className="text-sm font-extrabold text-ink tabular-nums block">
                            1.450
                          </span>
                          <span className="text-[11px] text-muted tabular-nums">kkal</span>
                        </div>
                      </div>
                      <div className="flex-1 space-y-1.5 text-[11px]">
                        <p className="font-bold text-ink tabular-nums">1.450 / 2.690</p>
                        <div>
                          <div className="flex justify-between gap-2 text-[11px] font-semibold whitespace-nowrap">
                            <span>Protein</span>
                            <span className="tabular-nums">64g / 99g</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-paper overflow-hidden mt-0.5">
                            <div className="h-full w-2/3 rounded-full bg-violet" />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between gap-2 text-[11px] font-semibold whitespace-nowrap">
                            <span>Karbo</span>
                            <span className="tabular-nums">215g / 405g</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-paper overflow-hidden mt-0.5">
                            <div className="h-full w-1/2 rounded-full bg-amber" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Morning Weight Sky Card (Matches Reference Sky Wave Card) */}
                  <div className="bg-tint-sky rounded-2xl p-3.5 flex flex-col justify-between gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-ink">Berat Pagi</span>
                      <Scale className="size-3.5 text-sky" aria-hidden="true" />
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="type-kpi-value text-ink">55,4</span>
                      <span className="text-xs font-bold text-muted">kg</span>
                    </div>
                    <SparkWaveSvg
                      values={[54.8, 55.0, 55.1, 55.3, 55.4]}
                      strokeColor="#2B84D8"
                      fillColor="rgba(43,132,216,0.20)"
                      smoothWave
                    />
                    <p className="text-xs font-semibold text-ink tabular-nums">
                      +0,4 kg dari minggu lalu
                    </p>
                  </div>

                  {/* Logged Meal Samples */}
                  <div className="bg-mist/60 rounded-2xl p-3.5 space-y-2 border border-line/70">
                    <div className="flex items-center justify-between text-xs font-extrabold text-ink">
                      <span>Catatan Makan</span>
                      <span className="text-[11px] font-semibold text-violet-deep">3 terisi</span>
                    </div>
                    <div className="space-y-1.5">
                      {sampleMeals.map((m) => (
                        <div
                          key={m.name}
                          className="flex items-center justify-between gap-2 bg-paper rounded-xl px-2.5 py-1.5 border border-line/70"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`size-2.5 rounded-full shrink-0 ${m.dot}`} aria-hidden="true" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-ink truncate">{m.name}</p>
                              <p className="text-[11px] text-muted">{m.slot}</p>
                            </div>
                          </div>
                          <span className="text-[11px] font-bold text-ink tabular-nums shrink-0">
                            {m.kcal}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Weekly Activity Purple Bars */}
                  <div className="bg-mist/60 rounded-2xl p-3.5 flex flex-col justify-between gap-2 border border-line/70">
                    <div className="flex items-center justify-between text-xs font-extrabold text-ink">
                      <span>Aktivitas Mingguan</span>
                      <Sparkles className="size-3.5 text-violet" aria-hidden="true" />
                    </div>
                    <div className="flex items-end gap-1.5 h-20 pt-2">
                      {weeklyBars.map((b) => (
                        <div key={b.day} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                          <div className="w-full flex-1 flex items-end bg-paper rounded-full overflow-hidden p-0.5">
                            <div
                              className={`w-full rounded-full ${b.active ? "bg-violet" : "bg-lavender"
                                }`}
                              style={{ height: `${b.pct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-bold text-muted">{b.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Auth Card */}
              <div className="md:col-start-2 md:row-start-1 xl:col-start-3">
                <LandingAuthCard googleAuthEnabled={googleAuthEnabled} />
              </div>
            </div>
          </div>

          {/* Smooth White Curved Transition Divider */}
          <svg
            viewBox="0 0 1440 72"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 w-full h-12 sm:h-16 pointer-events-none"
            aria-hidden="true"
          >
            <path
              fill="#FFFFFF"
              d="M0,42 C360,84 1080,0 1440,42 L1440,72 L0,72 Z"
            />
          </svg>
        </section>

        {/* Cara Memulai — 4 Numbered Step Cards */}
        <section id="cara-kerja" className="bg-paper py-10 sm:py-14">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_3.2fr] gap-6 items-start">
              <div className="space-y-2 lg:pt-2">
                <h2 className="type-section-title text-ink">Cara memulai</h2>
                <p className="text-sm leading-relaxed text-muted [text-wrap:pretty]">
                  Hanya dalam beberapa langkah, kamu bisa langsung mencatat asupan harian.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {onboardingSteps.map((step) => (
                  <div
                    key={step.num}
                    className="bento-card p-5 flex flex-col gap-3 bg-paper relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex size-8 items-center justify-center rounded-full bg-tint-lavender text-violet-deep text-xs font-extrabold tabular-nums">
                        {step.num}
                      </span>
                      {step.icon === "google" && <GoogleMark />}
                      {step.icon === "invite" && (
                        <UserCheck className="size-5 text-violet" aria-hidden="true" />
                      )}
                      {step.icon === "profile" && (
                        <ClipboardList className="size-5 text-violet" aria-hidden="true" />
                      )}
                      {step.icon === "done" && (
                        <CheckCircle2 className="size-5 text-leaf" aria-hidden="true" />
                      )}
                    </div>
                    <h3 className="type-card-title text-ink">{step.title}</h3>
                    <p className="text-sm leading-relaxed text-muted">{step.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3 Core Everyday Benefits */}
        <section id="fitur" className="bg-paper pb-12 pt-2">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6 space-y-6">
            <h2 className="type-section-title text-ink">
              Yang bisa kamu lakukan setiap hari
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <article className="bg-mist/60 border border-line rounded-3xl p-6 space-y-2.5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-tint-lime text-leaf-deep shrink-0">
                    <Utensils className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="type-card-title text-ink">Catat asupan</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted [text-wrap:pretty]">
                  Masukkan makanan dengan cepat dari daftar menu masakan Indonesia, menu favoritmu, atau foto piring makanmu.
                </p>
              </article>

              <article className="bg-mist/60 border border-line rounded-3xl p-6 space-y-2.5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-tint-amber text-carbs shrink-0">
                    <PieChart className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="type-card-title text-ink">Pahami nutrisi</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted [text-wrap:pretty]">
                  Ketahui jumlah kalori, protein, karbohidrat, dan lemak dari setiap waktu makan dengan angka yang jelas dan jujur.
                </p>
              </article>

              <article className="bg-mist/60 border border-line rounded-3xl p-6 space-y-2.5">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-tint-lavender text-violet-deep shrink-0">
                    <TrendingUp className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="type-card-title text-ink">Pantau progres</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted [text-wrap:pretty]">
                  Catat berat badan tiap pagi dan dapatkan saran penyesuaian target kalori secara bertahap dari perkembangan beratmu.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Closing Violet Banner with Bright Lime CTA */}
        <section className="mx-auto max-w-[1240px] px-4 pb-12 sm:px-6">
          <div className="cta-violet-band rounded-3xl px-6 py-7 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-[0_20px_44px_-22px_rgba(99,81,226,0.55)]">
            <p className="text-lg sm:text-[21px] leading-snug font-extrabold text-paper text-center sm:text-left [text-wrap:balance]">
              Langkah kecil, pemahaman yang lebih baik.
            </p>
            <Link
              href="/daftar"
              prefetch={false}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 text-sm sm:text-[15px] bg-lime text-ink font-extrabold rounded-full hover:brightness-95 shrink-0 shadow-xs focus-visible:outline-3 focus-visible:outline-paper"
            >
              <span>Mulai Gratis</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="bg-paper border-t border-line py-6">
        <div className="mx-auto flex max-w-[1240px] flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-4 sm:px-6 text-sm text-muted">
          <NalarLogo href="/" size="sm" />
          <div className="flex items-center gap-6 font-semibold text-ink">
            <Link href="/panduan" className="hover:text-violet-deep transition-colors">
              Panduan Pemula
            </Link>
            <Link href="/tentang" className="hover:text-violet-deep transition-colors">
              Tentang & Privasi
            </Link>
            <Link href="/masuk" prefetch={false} className="hover:text-violet-deep transition-colors">
              Masuk
            </Link>
            <Link href="/daftar" prefetch={false} className="hover:text-violet-deep transition-colors">
              Daftar
            </Link>
          </div>
          <span className="text-xs text-muted">NALAR · Nutrisi dan Nalar</span>
        </div>
      </footer>
    </div>
  )
}
