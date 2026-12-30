"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState, type ReactNode } from "react"
import {
  BookOpen,
  CalendarDays,
  HelpCircle,
  Home,
  PlusCircle,
  RotateCcw,
  Scale,
  UserRound,
  WifiOff,
} from "lucide-react"
import { NalarLogo } from "./nalar-logo"
import {
  clearUserOfflineData,
  listOutbox,
  markBootstrapDirty,
  OUTBOX_CHANGED_EVENT,
} from "@/lib/offline-db"
import { flushOutbox } from "@/lib/sync-client"
import { useOnline } from "@/lib/use-online"
import { isDemoAccountEmail } from "@/server/demo-policy"

const navItems = [
  { label: "Hari Ini", href: "/", icon: Home },
  { label: "Riwayat", href: "/riwayat", icon: CalendarDays },
  { label: "Catat", href: "/catat", icon: PlusCircle },
  { label: "Berat", href: "/berat", icon: Scale },
  { label: "Saya", href: "/saya", icon: UserRound },
]

export function Nav({
  isOnline,
  pendingSyncCount,
  userId,
  userName,
  userEmail,
}: {
  isOnline?: boolean
  pendingSyncCount?: number
  userId?: string
  userName?: string
  userEmail?: string
}) {
  const pathname = usePathname()
  const liveOnline = useOnline()
  const effectiveOnline = isOnline ?? liveOnline
  const [autoPendingCount, setAutoPendingCount] = useState(0)

  useEffect(() => {
    if (!userId || pendingSyncCount !== undefined) return
    let cancelled = false

    const refreshOutbox = () => {
      void listOutbox(userId).then((items) => {
        if (!cancelled) setAutoPendingCount(items.length)
      })
    }

    const flushAndRefresh = () => {
      if (!navigator.onLine) {
        refreshOutbox()
        return
      }
      void flushOutbox(userId).then(() => {
        if (!cancelled) refreshOutbox()
      })
    }

    refreshOutbox()
    window.addEventListener(OUTBOX_CHANGED_EVENT, refreshOutbox)
    window.addEventListener("online", flushAndRefresh)
    return () => {
      cancelled = true
      window.removeEventListener(OUTBOX_CHANGED_EVENT, refreshOutbox)
      window.removeEventListener("online", flushAndRefresh)
    }
  }, [userId, pendingSyncCount])

  const effectivePending = pendingSyncCount ?? autoPendingCount

  const isRouteActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <>
      {/* Desktop Top Navigation */}
      <header className="hidden md:block sticky top-0 z-40 bg-paper/95 backdrop-blur-xs border-b border-line/80">
        <div className="mx-auto flex h-17 max-w-[1240px] items-center justify-between gap-2 lg:gap-4 px-4 lg:px-6">
          <NalarLogo href="/" size="md" />

          <nav aria-label="Navigasi utama" className="flex items-center gap-1 lg:gap-2">
            {navItems.map((item) => {
              const active = isRouteActive(item.href)
              const Icon = item.icon
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 lg:gap-2 min-h-[40px] px-2.5 lg:px-4 text-xs lg:text-sm font-semibold rounded-full transition-colors duration-150 whitespace-nowrap focus-visible:outline-3 focus-visible:outline-violet focus-visible:outline-offset-2 ${
                    active
                      ? "bg-ink text-paper shadow-xs"
                      : "bg-mist text-muted hover:bg-tint-lavender hover:text-ink"
                  }`}
                >
                  <Icon
                    className="size-4 shrink-0"
                    strokeWidth={active ? 2.2 : 1.75}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-1.5 lg:gap-2 shrink-0">
            {!effectiveOnline && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-tint-amber border border-amber/50 px-2.5 lg:px-3 py-1.5 text-xs font-bold text-ink tabular-nums whitespace-nowrap">
                <WifiOff className="size-3.5" aria-hidden="true" />
                {effectivePending > 0 ? `Offline (${effectivePending})` : "Offline"}
              </span>
            )}
            {effectiveOnline && effectivePending > 0 && (
              <span className="inline-flex items-center rounded-full bg-tint-lime px-2.5 lg:px-3 py-1.5 text-xs font-semibold text-ink border border-line tabular-nums whitespace-nowrap">
                Sinkron ({effectivePending})
              </span>
            )}
            <Link
              href="/panduan"
              title="Panduan Pemula"
              aria-label="Panduan Pemula"
              className="inline-flex items-center gap-1.5 min-h-[40px] px-2.5 lg:px-3 rounded-full border border-line bg-paper text-xs font-bold text-ink hover:border-violet hover:bg-tint-lavender/40 transition-colors focus-visible:outline-3 focus-visible:outline-violet"
            >
              <HelpCircle className="size-4 text-violet" aria-hidden="true" />
              <span className="hidden xl:inline">Panduan</span>
            </Link>
            <Link
              href="/tentang"
              title="Tentang & Privasi"
              aria-label="Tentang & Privasi"
              className="hidden lg:inline-flex size-10 items-center justify-center rounded-full border border-line bg-paper text-muted hover:text-ink hover:border-violet transition-colors focus-visible:outline-3 focus-visible:outline-violet"
            >
              <BookOpen className="size-4" aria-hidden="true" />
            </Link>
            {userName && (
              <Link
                href="/saya"
                className="inline-flex items-center gap-2 p-1 lg:pl-1.5 lg:pr-3.5 lg:py-1 rounded-full border border-line bg-paper hover:border-violet transition-colors focus-visible:outline-3 focus-visible:outline-violet"
              >
                <span className="inline-flex size-8 items-center justify-center rounded-full bg-violet text-paper text-xs font-extrabold">
                  {userName.trim().slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden lg:flex flex-col leading-tight text-left max-w-[140px]">
                  <span className="text-xs font-bold text-ink truncate">{userName}</span>
                  {userEmail && (
                    <span className="text-[11px] text-muted truncate">{userEmail}</span>
                  )}
                </span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Compact Header (Logo + Offline chip + Quick Panduan ?) */}
      <header className="md:hidden sticky top-0 z-40 bg-paper/95 backdrop-blur-xs border-b border-line/80">
        <div className="flex h-14 items-center justify-between px-4 gap-2">
          <NalarLogo href="/" size="sm" />
          <div className="flex items-center gap-2">
            {!effectiveOnline && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber px-2.5 py-1 text-[11px] font-bold text-ink tabular-nums">
                <WifiOff className="size-3" aria-hidden="true" />
                {effectivePending > 0 ? `Offline (${effectivePending})` : "Offline"}
              </span>
            )}
            {effectiveOnline && effectivePending > 0 && (
              <span className="inline-flex items-center rounded-full bg-tint-lime border border-line px-2.5 py-1 text-[11px] font-bold text-ink tabular-nums">
                {effectivePending} antrean
              </span>
            )}
            <Link
              href="/panduan"
              aria-label="Panduan Pemula"
              className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-full bg-mist border border-line text-xs font-bold text-ink hover:border-violet"
            >
              <HelpCircle className="size-3.5 text-violet" aria-hidden="true" />
              <span>Panduan</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Navigation */}
      <nav
        aria-label="Navigasi bawah"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-line bg-paper/95 backdrop-blur-xs pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-10px_rgba(24,26,34,0.1)]"
      >
        <div className="mx-auto grid max-w-[480px] grid-cols-5 px-2 py-1.5 gap-1">
          {navItems.map((item) => {
            const active = isRouteActive(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center min-h-[50px] gap-0.5 rounded-2xl px-1 text-[11px] font-bold transition-colors focus-visible:outline-3 focus-visible:outline-violet ${
                  active ? "bg-ink text-paper" : "text-muted hover:text-ink"
                }`}
              >
                <Icon
                  className="size-4 shrink-0"
                  strokeWidth={active ? 2.25 : 1.75}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}

export function AppShell({
  children,
  isOnline,
  pendingSyncCount,
  userId,
  userName,
  userEmail,
}: {
  children: ReactNode
  isOnline?: boolean
  pendingSyncCount?: number
  userId?: string
  userName?: string
  userEmail?: string
}) {
  const router = useRouter()
  const isDemo = isDemoAccountEmail(userEmail)
  const [resettingDemo, setResettingDemo] = useState(false)
  const [demoNotice, setDemoNotice] = useState("")

  async function handleResetDemo() {
    setResettingDemo(true)
    setDemoNotice("")
    try {
      const res = await fetch("/api/auth/demo/reset", { method: "POST" })
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as { error?: string } | null
        setDemoNotice(payload?.error || "Gagal mereset data demo.")
        setResettingDemo(false)
        return
      }
      if (userId) {
        await clearUserOfflineData(userId)
      }
      markBootstrapDirty()
      setDemoNotice("Data demo dikembalikan ke kondisi awal.")
      window.dispatchEvent(new Event("nalar-demo-reset"))
      router.refresh()
    } catch {
      setDemoNotice("Gagal terhubung saat mereset data demo.")
    } finally {
      setResettingDemo(false)
    }
  }

  return (
    <div className="min-h-screen bg-mist text-ink flex flex-col">
      <Nav
        isOnline={isOnline}
        pendingSyncCount={pendingSyncCount}
        userId={userId}
        userName={userName}
        userEmail={userEmail}
      />
      <main className="flex-1 mx-auto w-full max-w-[1240px] px-4 pt-4 pb-24 md:px-6 md:py-6">
        {isDemo && (
          <div
            role="region"
            aria-label="Mode Demo"
            className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-carbs/30 bg-tint-amber px-4 py-2.5 text-xs"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-paper px-2.5 py-0.5 font-extrabold text-ink border border-line">
                Mode Demo
              </span>
              <span className="font-medium text-ink/85">
                {demoNotice || "Data contoh 14 hari siap dicoba. Perubahan tidak merusak akun asli."}
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetDemo}
              disabled={resettingDemo}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-line bg-paper px-3.5 py-2 font-bold text-ink hover:bg-mist disabled:opacity-60 cursor-pointer"
            >
              <RotateCcw className={`size-3.5 ${resettingDemo ? "animate-spin" : ""}`} aria-hidden="true" />
              <span>{resettingDemo ? "Mereset..." : "Reset Data Demo"}</span>
            </button>
          </div>
        )}
        {children}
      </main>
    </div>
  )
}
