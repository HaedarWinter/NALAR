import { auth } from "@/server/auth"
import { headers } from "next/headers"
import { db } from "@/server/db"
import { target } from "@/server/db/schema"
import { desc, eq } from "drizzle-orm"
import { redirect } from "next/navigation"
import { Suspense } from "react"
import { MealForm } from "@/components/meal-form"
import { MealList } from "@/components/meal-list"
import { summarize, splitSlots } from "@/domain/summary"

interface MealItem {
  food: string
  kcal: number
  quantity: number
}

interface Meal {
  id: string
  slot: string
  eatenAt: string
  items: MealItem[]
}

async function HomeMealList({ date, targetData }: { date: string; targetData: { kcal: number; proteinG: number; carbsG: number; fatG: number } }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return null
  
  const res = await fetch(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/meals?date=${date}`, {
    cache: "no-store"
  })
  const data = await res.json()
  const meals = (data.meals || []) as Meal[]
  
  const allItems = meals.flatMap((m) => m.items)
  const summary = summarize(allItems, targetData)
  const slots = splitSlots(targetData.kcal, { breakfast: 0.25, lunch: 0.35, dinner: 0.30, snack: 0.10 })
  
  return (
    <>
      <section className="rounded-base border-2 border-ink bg-paper p-4">
        <p className="text-muted text-sm">Sudah dimakan</p>
        <p className="text-[48px]/[48px] font-extrabold tabular-nums" style={{ fontStretch: "75%" }}>{summary.eaten.kcal.toLocaleString("id-ID")}</p>
        <p className="text-muted text-sm">kkal dari {targetData.kcal.toLocaleString("id-ID")} kkal</p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-mist">
          <div className="h-full bg-turmeric" style={{ width: `${Math.min((summary.eaten.kcal / targetData.kcal) * 100, 100)}%` }} />
        </div>
      </section>
      <section className="rounded-base border-2 border-ink bg-paper p-4">
        <h3 className="mb-2 text-sm font-bold">Jadwal makan hari ini</h3>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between">
            <span>Sarapan</span>
            <span className="font-mono tabular-nums">{slots.breakfast} kkal</span>
          </div>
          <div className="flex justify-between">
            <span>Makan siang</span>
            <span className="font-mono tabular-nums">{slots.lunch} kkal</span>
          </div>
          <div className="flex justify-between">
            <span>Makan malam</span>
            <span className="font-mono tabular-nums">{slots.dinner} kkal</span>
          </div>
          <div className="flex justify-between">
            <span>Snack</span>
            <span className="font-mono tabular-nums">{slots.snack} kkal</span>
          </div>
        </div>
      </section>
      <MealList meals={meals} />
    </>
  )
}

async function HomeContent() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/masuk")

  const rows = await db.select().from(target).where(eq(target.userId, session.user.id)).orderBy(desc(target.effectiveDate)).limit(1)
  if (rows.length === 0) redirect("/mulai")

  const targetData = {
    kcal: rows[0]!.kcal,
    proteinG: rows[0]!.proteinG,
    carbsG: rows[0]!.carbsG,
    fatG: rows[0]!.fatG,
  }
  const today = new Intl.DateTimeFormat("id-ID", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Jakarta" }).format(new Date()).split("/").reverse().join("-")

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col gap-6 bg-mist px-4 py-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">Hari ini</h1>
        <p className="text-muted">{new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" }).format(new Date())}</p>
      </header>
      <section className="rounded-base border-2 border-ink bg-paper p-4">
        <h2 className="mb-3 font-bold">Catat makan</h2>
        <MealForm onSuccess={() => window.location.reload()} />
      </section>
      <Suspense fallback={<p className="py-4 text-center text-muted text-sm">Memuat...</p>}>
        <HomeMealList date={today} targetData={targetData} />
      </Suspense>
    </main>
  )
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="mx-auto flex min-h-screen w-full max-w-[480px] items-center justify-center bg-mist">Memuat...</div>}>
      <HomeContent />
    </Suspense>
  )
}