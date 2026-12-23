"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"

type AuthFormProps = { mode: "sign-in" | "sign-up" }

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter()
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  async function submit(formData: FormData) {
    setPending(true)
    setError("")
    const email = String(formData.get("email") ?? "")
    const password = String(formData.get("password") ?? "")
    const result = mode === "sign-up"
      ? await authClient.signUp.email({ name: String(formData.get("name") ?? ""), email, password, inviteCode: String(formData.get("inviteCode") ?? "") })
      : await authClient.signIn.email({ email, password })

    setPending(false)
    if (result.error) {
      setError(result.error.message ?? "Autentikasi gagal")
      return
    }
    router.push("/")
    router.refresh()
  }

  return (
    <form action={submit} className="flex flex-col gap-4">
      {mode === "sign-up" && <label className="flex flex-col gap-2 text-base">Nama lengkap<input required name="name" type="text" className="h-12 rounded-base border border-line bg-paper px-3 text-base" /></label>}
      <label className="flex flex-col gap-2 text-base">Email<input required name="email" type="email" className="h-12 rounded-base border border-line bg-paper px-3 text-base" /></label>
      <label className="flex flex-col gap-2 text-base">Password, minimal 10 karakter<input required name="password" type="password" minLength={10} className="h-12 rounded-base border border-line bg-paper px-3 text-base" /></label>
      {mode === "sign-up" && <label className="flex flex-col gap-2 text-base">Kode undangan<input required name="inviteCode" type="text" className="h-12 rounded-base border border-line bg-paper px-3 text-base" /></label>}
      {error && <p className="text-danger" role="alert">{error}</p>}
      <button disabled={pending} className="mt-2 h-12 rounded-base bg-ink px-4 font-bold text-paper disabled:cursor-not-allowed disabled:opacity-60">{pending ? "Memproses" : mode === "sign-up" ? "Daftar" : "Masuk"}</button>
    </form>
  )
}
