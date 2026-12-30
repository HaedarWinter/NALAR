"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Lock, Mail } from "lucide-react"
import { Button } from "@/components/Button"
import { NalarLogo } from "@/components/nalar-logo"
import { authClient } from "@/lib/auth-client"

export function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

export function LandingAuthCard({
  googleAuthEnabled = true,
}: {
  googleAuthEnabled?: boolean
}) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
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
      setError("Gagal terhubung ke server. Periksa koneksi internetmu.")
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
      setError("Koneksi ke Google gagal. Coba ulangi lagi.")
      setGoogleLoading(false)
    }
  }

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await authClient.signIn.email({ email, password })
      if (res.error) {
        setError("Email atau password salah")
        setLoading(false)
        return
      }
      router.push("/")
      router.refresh()
    } catch {
      setError("Gagal terhubung ke server. Periksa koneksi internetmu.")
      setLoading(false)
    }
  }

  return (
    <aside
      aria-label="Masuk ke NALAR"
      className="bento-card p-6 space-y-4 shadow-[0_18px_40px_-20px_rgba(63,51,148,0.22)]"
    >
      <div className="flex flex-col items-center text-center gap-1.5">
        <NalarLogo animated size="sm" showWordmark={false} />
        <h2 className="type-card-title text-ink mt-1">Selamat datang di NALAR</h2>
        <p className="text-xs text-muted leading-snug [text-wrap:pretty]">
          Masuk atau buat akun untuk menyimpan progres harianmu
        </p>
      </div>

      {googleAuthEnabled && (
        <>
          <Button
            type="button"
            variant="secondary"
            className="w-full min-h-[44px] text-sm font-semibold"
            loading={googleLoading}
            onClick={handleGoogle}
          >
            <GoogleMark />
            <span>Lanjutkan dengan Google</span>
          </Button>

          <div className="relative flex items-center">
            <div className="flex-1 border-t border-line" />
            <span className="px-2.5 text-xs font-medium text-muted">atau</span>
            <div className="flex-1 border-t border-line" />
          </div>
        </>
      )}

      <form onSubmit={handleSignIn} className="space-y-2.5">
        <div className="relative">
          <label htmlFor="landing-email" className="sr-only">
            Email
          </label>
          <Mail
            className="size-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="landing-email"
            name="landingEmail"
            type="email"
            autoComplete="email"
            placeholder="Email kamu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="h-11 w-full bg-mist pl-10 pr-3.5 text-base sm:text-sm text-ink placeholder:text-muted placeholder:opacity-100 border border-line rounded-xl focus:bg-paper focus:outline-3 focus:outline-violet/20 focus:border-violet"
          />
        </div>

        <div className="relative">
          <label htmlFor="landing-password" className="sr-only">
            Password
          </label>
          <Lock
            className="size-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="landing-password"
            name="landingPassword"
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="h-11 w-full bg-mist pl-10 pr-3.5 text-base sm:text-sm text-ink placeholder:text-muted placeholder:opacity-100 border border-line rounded-xl focus:bg-paper focus:outline-3 focus:outline-violet/20 focus:border-violet"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-bold text-danger">
            {error}
          </p>
        )}

        <Button type="submit" variant="leaf" loading={loading} className="w-full min-h-[44px]">
          Masuk
        </Button>
      </form>

      <Button
        type="button"
        variant="amber"
        loading={demoLoading}
        onClick={handleDemoLogin}
        className="w-full min-h-[44px] text-xs font-extrabold"
      >
        Coba Akun Demo (Tanpa Kode)
      </Button>

      <div className="pt-2 border-t border-line text-center text-xs text-muted space-y-1">
        <p>
          Belum punya akun?{" "}
          <Link href="/daftar" prefetch={false} className="font-bold text-violet-deep hover:underline">
            Buat akun
          </Link>
        </p>
        <p className="text-xs text-muted">
          Akses privat dengan kode undangan
        </p>
      </div>
    </aside>
  )
}
