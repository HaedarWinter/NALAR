"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { GoogleMark } from "@/components/LandingAuthCard"
import { NalarLogo } from "@/components/nalar-logo"
import { authClient } from "@/lib/auth-client"

interface AuthFormProps {
  mode: "masuk" | "daftar"
  googleAuthEnabled?: boolean
}

export function AuthForm({ mode, googleAuthEnabled = true }: AuthFormProps) {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [inviteCode, setInviteCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)

  async function handleDemoLogin() {
    setError("")
    setDemoLoading(true)
    try {
      const res = await fetch("/api/auth/demo", { method: "POST" })
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        setError(data?.error || "Gagal membuka akun demo. Silakan coba lagi.")
        setDemoLoading(false)
        return
      }
      router.push("/")
      router.refresh()
    } catch {
      setError("Terjadi kesalahan. Periksa koneksi internet dan coba lagi.")
      setDemoLoading(false)
    }
  }

  async function handleGoogle() {
    setError("")
    setGoogleLoading(true)
    try {
      const res = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/mulai",
      })
      if (res.error) {
        setError(res.error.message || "Gagal masuk dengan Google")
        setGoogleLoading(false)
      }
    } catch {
      setError("Koneksi Google gagal. Coba ulangi beberapa saat lagi.")
      setGoogleLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      if (mode === "daftar") {
        const res = await authClient.signUp.email({
          email,
          password,
          name,
          inviteCode,
        })
        if (res.error) {
          setError(res.error.message || "Gagal mendaftar. Periksa data dan kode undangan.")
          setLoading(false)
          return
        }
        router.push("/mulai")
        router.refresh()
        return
      }

      const res = await authClient.signIn.email({ email, password })
      if (res.error) {
        setError("Email atau password salah")
        setLoading(false)
        return
      }
      router.push("/")
      router.refresh()
    } catch {
      setError("Terjadi kesalahan. Periksa koneksi internet dan coba lagi.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen hero-lavender flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-[420px] space-y-5">
        <div className="flex flex-col items-center text-center gap-1.5">
          <NalarLogo animated href="/" size="lg" />
          <p className="text-xs font-medium text-muted">
            Catatan makan & perkembangan berat harianmu
          </p>
        </div>

        <div className="bento-card p-6 space-y-5 shadow-[0_18px_40px_-20px_rgba(63,51,148,0.22)]">
          <div className="pb-3 border-b border-line">
            <h1 className="type-page-title text-ink">
              {mode === "daftar" ? "Buat akun baru" : "Masuk ke NALAR"}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {mode === "daftar"
                ? "Khusus lingkaran teman dengan kode undangan."
                : "Lanjutkan catatan makanan dan progres harianmu."}
            </p>
          </div>

          {googleAuthEnabled && (
            <>
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                loading={googleLoading}
                onClick={handleGoogle}
              >
                <GoogleMark />
                <span>Lanjutkan dengan Google</span>
              </Button>

              <div className="relative flex items-center py-1">
                <div className="flex-1 border-t border-line" />
                <span className="px-3 text-xs font-medium text-muted">atau dengan email</span>
                <div className="flex-1 border-t border-line" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "daftar" && (
              <Input
                label="Nama lengkap"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Nama panggilan atau lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@contoh.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label={mode === "daftar" ? "Password (minimal 10 karakter)" : "Password"}
              name="password"
              type="password"
              autoComplete={mode === "daftar" ? "new-password" : "current-password"}
              minLength={10}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {mode === "daftar" && (
              <Input
                label="Kode undangan"
                name="inviteCode"
                type="text"
                autoComplete="off"
                placeholder="Masukkan kode undangan"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                required
              />
            )}

            {error && (
              <div
                role="alert"
                className="border border-danger/40 bg-tint-coral p-3 text-sm font-bold text-danger rounded-2xl"
              >
                {error}
              </div>
            )}

            <Button type="submit" variant="leaf" loading={loading} className="w-full">
              {mode === "daftar" ? "Daftar" : "Masuk"}
            </Button>
          </form>

          {mode === "masuk" && (
            <Button
              type="button"
              variant="amber"
              loading={demoLoading}
              onClick={handleDemoLogin}
              className="w-full"
            >
              Coba Akun Demo (Tanpa Kode)
            </Button>
          )}

          <p className="text-sm text-center text-muted pt-2 border-t border-line">
            {mode === "daftar" ? (
              <>
                Sudah punya akun?{" "}
                <Link href="/masuk" className="font-bold text-violet-deep hover:underline">
                  Masuk
                </Link>
              </>
            ) : (
              <>
                Belum punya akun?{" "}
                <Link href="/daftar" className="font-bold text-violet-deep hover:underline">
                  Daftar dengan kode undangan
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
