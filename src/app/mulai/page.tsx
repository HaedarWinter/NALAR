import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { ProfileForm } from "@/components/profile-form"
import { MulaiSkeleton } from "@/components/Skeletons"
import { getProfileAndTarget } from "@/server/services/profile"
import { getSessionUser } from "@/server/session"

export const prefetch = "force-disabled"

export const metadata: Metadata = {
  title: "Mulai & Hitung Target",
  robots: { index: false, follow: false },
}

async function MulaiEntry() {
  await connection()
  const session = await getSessionUser()
  if (!session) {
    redirect("/masuk")
  }

  if (session.inviteVerified) {
    const { profile } = await getProfileAndTarget(session.userId)
    if (profile) {
      redirect("/")
    }
  }

  return (
    <ProfileForm
      inviteVerified={session.inviteVerified}
      defaultTimezone="Asia/Jakarta"
    />
  )
}

export default function MulaiPage() {
  return (
    <Suspense fallback={<MulaiSkeleton />}>
      <MulaiEntry />
    </Suspense>
  )
}
