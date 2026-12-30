import type { Metadata } from "next"
import { Suspense } from "react"
import { SayaClient } from "@/components/SayaClient"
import { SayaSkeleton } from "@/components/Skeletons"
import { loadAuthenticatedBootstrap } from "@/server/load-bootstrap"

export const metadata: Metadata = {
  title: "Saya & Pengaturan",
  robots: { index: false, follow: false },
}

async function SayaEntry() {
  const snapshot = await loadAuthenticatedBootstrap()
  return <SayaClient initialSnapshot={snapshot} />
}

export default function SayaPage() {
  return (
    <Suspense fallback={<SayaSkeleton />}>
      <SayaEntry />
    </Suspense>
  )
}
