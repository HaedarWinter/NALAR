import type { MetadataRoute } from "next"
import { getSiteUrl } from "@/lib/site-url"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl()
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/panduan", "/tentang", "/masuk", "/daftar"],
        disallow: ["/api/", "/mulai", "/catat", "/riwayat", "/berat", "/saya"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
