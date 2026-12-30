"use client"

import Link from "next/link"
import { useEffect } from "react"
import { AlertTriangle, RefreshCw } from "lucide-react"
import { Button } from "@/components/Button"
import { NalarLogo } from "@/components/nalar-logo"

export default function RouteError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen bg-mist text-ink flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-[460px] space-y-5 text-center">
        <div className="flex justify-center">
          <NalarLogo href="/" size="lg" />
        </div>
        <div className="bento-card p-6 sm:p-8 space-y-4">
          <div className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-tint-coral text-danger">
            <AlertTriangle className="size-6" aria-hidden="true" />
          </div>
          <h1 className="type-page-title text-ink">Ada gangguan sebentar</h1>
          <p className="text-sm text-muted leading-relaxed">
            Halaman ini gagal dimuat. Periksa koneksi internetmu lalu muat ulang, atau kembali ke beranda.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Button type="button" variant="amber" onClick={() => retry()} className="flex-1">
              <RefreshCw className="size-4" aria-hidden="true" />
              <span>Muat ulang</span>
            </Button>
            <Link
              href="/"
              className="inline-flex flex-1 items-center justify-center min-h-[46px] px-5 text-sm font-bold rounded-full border border-line bg-paper text-ink hover:border-ink"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
