import Link from "next/link"
import { ArrowLeft, HelpCircle } from "lucide-react"
import { NalarLogo } from "@/components/nalar-logo"

export default function NotFound() {
  return (
    <div className="min-h-screen bg-mist text-ink flex flex-col justify-center px-4 py-10">
      <main className="mx-auto w-full max-w-[460px] space-y-5 text-center">
        <div className="flex justify-center">
          <NalarLogo href="/" size="lg" />
        </div>
        <div className="bento-card p-6 sm:p-8 space-y-4">
          <span className="inline-flex items-center rounded-full bg-tint-lavender px-3 py-1 text-xs font-extrabold text-violet-deep tabular-nums">
            404
          </span>
          <h1 className="type-page-title text-ink">Halaman tidak ditemukan</h1>
          <p className="text-sm text-muted leading-relaxed">
            Alamat yang kamu buka tidak ada atau sudah dipindahkan. Kamu bisa kembali ke halaman utama atau membaca panduan pemula.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center gap-2 min-h-[46px] px-5 bg-leaf text-paper text-sm font-bold rounded-full hover:brightness-95"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>
            <Link
              href="/panduan"
              className="inline-flex items-center justify-center gap-1.5 min-h-[46px] px-5 bg-paper border border-line text-ink text-sm font-bold rounded-full hover:border-violet"
            >
              <HelpCircle className="size-4 text-violet" aria-hidden="true" />
              <span>Panduan</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
