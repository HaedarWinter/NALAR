import type { Metadata } from "next"
import { Suspense } from "react"
import { DraftClient } from "@/components/DraftClient"
import { DraftSkeleton } from "@/components/Skeletons"
import { loadAuthenticatedBootstrap } from "@/server/load-bootstrap"

export const prefetch = "force-disabled"

export const metadata: Metadata = {
  title: "Tinjau Hasil Foto",
  robots: { index: false, follow: false },
}

async function DraftEntry() {
  const snapshot = await loadAuthenticatedBootstrap()
  return <DraftClient initialSnapshot={snapshot} />
}

export default function DraftPage() {
  return (
    <Suspense fallback={<DraftSkeleton />}>
      <DraftEntry />
    </Suspense>
  )
}
