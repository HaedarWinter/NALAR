import type { Metadata } from "next"
import { Suspense } from "react"
import { BeratClient } from "@/components/BeratClient"
import { BeratSkeleton } from "@/components/Skeletons"
import { loadAuthenticatedBootstrap } from "@/server/load-bootstrap"

export const metadata: Metadata = {
  title: "Berat & Saran",
  robots: { index: false, follow: false },
}

async function BeratEntry() {
  const snapshot = await loadAuthenticatedBootstrap()
  return <BeratClient initialSnapshot={snapshot} />
}

export default function BeratPage() {
  return (
    <Suspense fallback={<BeratSkeleton />}>
      <BeratEntry />
    </Suspense>
  )
}
