import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { HariIniClient } from "@/components/HariIniClient"
import { LandingPage } from "@/components/LandingPage"
import { DashboardSkeleton } from "@/components/Skeletons"
import { buildBootstrapForUser } from "@/server/load-bootstrap"
import { getSessionUser } from "@/server/session"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

interface HomePageProps {
  searchParams: Promise<{ tanggal?: string }>
}

async function HomeEntry({ searchParams }: HomePageProps) {
  await connection()
  const session = await getSessionUser()
  if (!session) {
    return <LandingPage />
  }

  if (!session.inviteVerified) {
    redirect("/mulai")
  }

  const [initialSnapshot, params] = await Promise.all([
    buildBootstrapForUser(session),
    searchParams,
  ])
  if (!initialSnapshot) {
    redirect("/mulai")
  }

  const initialDate =
    typeof params?.tanggal === "string" ? params.tanggal : undefined

  return <HariIniClient initialSnapshot={initialSnapshot} initialDate={initialDate} />
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <HomeEntry searchParams={searchParams} />
    </Suspense>
  )
}
