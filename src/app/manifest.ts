import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "NALAR: Nutrisi dan Nalar",
    short_name: "NALAR",
    description:
      "Catat makanan sehari-hari, pahami target kalori dan gizi, lalu pantau perkembangan berat badanmu.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F5F6FB",
    theme_color: "#6351E2",
    categories: ["health", "fitness", "food"],
    shortcuts: [
      {
        name: "Catat Makan",
        short_name: "Catat",
        description: "Cari makanan Indonesia atau pindai foto makanan",
        url: "/catat",
        icons: [{ src: "/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Timbang Pagi",
        short_name: "Timbang",
        description: "Catat berat badan pagi dan cek saran kalori mingguan",
        url: "/berat",
        icons: [{ src: "/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Panduan Pemula",
        short_name: "Panduan",
        description: "Pelajari arti kalori, takaran porsi, dan cara kerja NALAR",
        url: "/panduan",
        icons: [{ src: "/icon-192x192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
    icons: [
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/logo.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  }
}
