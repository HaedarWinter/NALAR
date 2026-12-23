import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Archivo } from "next/font/google"
import "./globals.css"

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
})

export const metadata: Metadata = {
  title: "NALAR",
  description: "Catat makanan, pahami nutrisi, bangun kebiasaan lebih baik.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={archivo.variable}>
      <body>{children}</body>
    </html>
  )
}
