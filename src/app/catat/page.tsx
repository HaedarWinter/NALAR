import type { Metadata } from "next"
import { Suspense } from "react"
import { CatatClient } from "@/components/CatatClient"
import { CatatSkeleton } from "@/components/Skeletons"
import { loadAuthenticatedBootstrap } from "@/server/load-bootstrap"

export const metadata: Metadata = {
  title: "Catat Makan",
  robots: { index: false, follow: false },
}

async function CatatEntry() {
  const snapshot = await loadAuthenticatedBootstrap()
  return <CatatClient initialSnapshot={snapshot} />
}

export default function CatatPage() {
  return (
    <Suspense fallback={<CatatSkeleton />}>
      <CatatEntry />
    </Suspense>
  )
}
