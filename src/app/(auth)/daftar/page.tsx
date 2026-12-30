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
  title: "Daftar",
  description: "Daftar akun NALAR menggunakan kode undangan privat.",
  alternates: { canonical: "/daftar" },
}

async function DaftarGuard() {
  await connection()
  const user = await getSessionUser()
  if (user) {
    redirect(user.inviteVerified ? "/" : "/mulai")
  }
  return <AuthForm mode="daftar" googleAuthEnabled={isGoogleAuthConfigured()} />
}

export default function DaftarPage() {
  return (
    <Suspense fallback={<AuthCardSkeleton />}>
      <DaftarGuard />
    </Suspense>
  )
}
