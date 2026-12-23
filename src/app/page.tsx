import { auth } from "@/server/auth"
import { headers } from "next/headers"
import { db } from "@/server/db"
import { target } from "@/server/db/schema"
import { desc, eq } from "drizzle-orm"
import { redirect } from "next/navigation"
import { Suspense } from "react"

async function HomeContent() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/masuk")

  const rows = await db.select().from(target).where(eq(target.userId, session.user.id)).orderBy(desc(target.effectiveDate)).limit(1)
  if (rows.length === 0) redirect("/mulai")

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col gap-6 bg-mist px-4 py-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">Hari ini</h1>
        <p className="text-muted">{new Intl.DateTimeFormat("id-ID", { weekday: "short", day: "numeric", month: "short" }).format(new Date())}</p>
      </header>
      <section className="rounded-base border-2 border-ink bg-paper p-4">
        <p className="text-muted text-sm">Estimasi kebutuhan harian</p>
        <p className="text-[72px]/[72px] font-extrabold tabular-nums" style={{ fontStretch: "75%" }}>{rows[0].kcal.toLocaleString("id-ID")}</p>
        <p className="text-muted text-sm">kkal</p>
      </section>
      <p className="text-center text-muted text-sm">Belum ada catatan. Catat makan pertama.</p>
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
