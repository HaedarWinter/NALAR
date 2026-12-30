"use client"

import { useEffect } from "react"

export default function GlobalError({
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
    <html lang="id">
      <body className="min-h-screen bg-[#F5F6FB] text-[#181A22] flex items-center justify-center p-6 font-sans antialiased">
        <main className="w-full max-w-[440px] rounded-3xl border border-[#E4E6F0] bg-white p-7 text-center space-y-4">
          <h1 className="text-2xl font-extrabold">Terjadi kendala aplikasi</h1>
          <p className="text-sm text-[#585E6E] leading-relaxed">
            Tutup atau muat ulang halaman untuk melanjutkan catatan makananmu.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#3F831B] px-6 text-sm font-bold text-white cursor-pointer"
          >
            Muat ulang aplikasi
          </button>
        </main>
      </body>
    </html>
  )
}
