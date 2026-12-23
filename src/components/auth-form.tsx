"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { Button } from "./Button"
import { Input } from "./Input"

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

  async function signInWithGoogle() {
    await authClient.signIn.social({ provider: "google", callbackURL: "/mulai" })
  }

  return (
    <div className="flex flex-col gap-6">
      {mode === "sign-in" && (
        <>
          <Button variant="secondary" onClick={signInWithGoogle} type="button" className="w-full">
            Masuk dengan Google
          </Button>
          <div className="flex items-center gap-4">
            <div className="h-[3px] flex-1 bg-line" />
            <span className="text-sm font-medium text-muted">atau</span>
            <div className="h-[3px] flex-1 bg-line" />
          </div>
        </>
      )}
      <form action={submit} className="flex flex-col gap-6">
        {mode === "sign-up" && (
          <label className="flex flex-col gap-4">
            <span className="text-sm font-medium text-ink">Nama lengkap</span>
            <Input required name="name" type="text" />
          </label>
        )}
        <label className="flex flex-col gap-4">
          <span className="text-sm font-medium text-ink">Email</span>
          <Input required name="email" type="email" />
        </label>
        <label className="flex flex-col gap-4">
          <span className="text-sm font-medium text-ink">Password</span>
          <Input required name="password" type="password" minLength={10} />
          <span className="text-sm text-muted">Minimal 10 karakter</span>
        </label>
        {mode === "sign-up" && (
          <label className="flex flex-col gap-4">
            <span className="text-sm font-medium text-ink">Kode undangan</span>
            <Input required name="inviteCode" type="text" />
          </label>
        )}
        {error && (
          <p className="text-danger" role="alert">
            {error}
          </p>
        )}
        <Button disabled={pending} className="w-full">
          {pending ? "Memproses" : mode === "sign-up" ? "Daftar" : "Masuk"}
        </Button>
      </form>
    </div>
  )
}
