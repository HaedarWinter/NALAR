import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { AuthForm } from "@/components/auth-form"
import { AuthCardSkeleton } from "@/components/Skeletons"
import { isGoogleAuthConfigured } from "@/server/auth-validation"
import { getSessionUser } from "@/server/session"

export const prefetch = "force-disabled"

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun NALAR kamu.",
  alternates: { canonical: "/masuk" },
}

async function MasukGuard() {
  await connection()
  const user = await getSessionUser()
  if (user) {
    redirect(user.inviteVerified ? "/" : "/mulai")
  }
  return <AuthForm mode="masuk" googleAuthEnabled={isGoogleAuthConfigured()} />
}

export default function MasukPage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <MasukGuard />
    </Suspense>
  )
}
