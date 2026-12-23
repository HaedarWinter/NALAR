import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NALAR",
    short_name: "NALAR",
    description: "Catat makanan, pahami nutrisi, bangun kebiasaan lebih baik.",
    start_url: "/",
    display: "standalone",
    background_color: "#EEF1EC",
    theme_color: "#14201A",
  }
}
