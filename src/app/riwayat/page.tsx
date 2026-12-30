import type { Metadata } from "next"
import { Suspense } from "react"
import { RiwayatClient } from "@/components/RiwayatClient"
import { RiwayatSkeleton } from "@/components/Skeletons"
import { loadAuthenticatedBootstrap } from "@/server/load-bootstrap"

export const metadata: Metadata = {
  title: "Riwayat",
  robots: { index: false, follow: false },
}

async function RiwayatEntry() {
  const snapshot = await loadAuthenticatedBootstrap()
  return <RiwayatClient initialSnapshot={snapshot} />
}

export default function RiwayatPage() {
  return (
    <Suspense fallback={<RiwayatSkeleton />}>
      <RiwayatEntry />
    </Suspense>
  )
}
