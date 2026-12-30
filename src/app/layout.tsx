import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans } from "next/font/google"
import { SwRegister } from "@/components/sw-register"
import { getSiteUrl } from "@/lib/site-url"
import "./globals.css"

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
})

const siteUrl = getSiteUrl()

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NALAR: Catat Makanan & Pahami Pola Makan Harian",
    template: "%s | NALAR",
  },
  description:
    "Catat makanan harianmu dengan cepat, pahami kalori serta nutrisi, dan pantau perubahan berat badan setiap minggu dari hal sederhana.",
  keywords: [
    "pencatat makanan Indonesia",
    "kalkulator kalori harian",
    "catatan gizi dan makro",
    "pantau berat badan",
    "NALAR",
  ],
  authors: [{ name: "NALAR" }],
  creator: "NALAR",
  applicationName: "NALAR",
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo.svg", type: "image/svg+xml" },
      { url: "/icon-192x192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "NALAR",
    title: "NALAR: Kenali Pola Makanmu Secara Sederhana",
    description:
      "Aplikasi pencatat makanan Indonesia yang tetap bekerja tanpa internet, dilengkapi foto makanan pintar dan evaluasi berat badan mingguan.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "NALAR — Catat makanan dan pahami pola makanmu",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NALAR: Kenali Pola Makanmu Secara Sederhana",
    description:
      "Catat makanan Indonesia harianmu, lihat perkiraan kalori dan gizinya, lalu pantau perubahan berat badanmu.",
    images: ["/og-image.png"],
  },
}

export const viewport: Viewport = {
  themeColor: "#6351E2",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" className={jakarta.variable}>
      <body className="min-h-screen bg-mist text-ink antialiased selection:bg-lavender selection:text-ink">
        <SwRegister />
        {children}
      </body>
    </html>
  )
}
