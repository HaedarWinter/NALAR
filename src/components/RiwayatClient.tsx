"use client"

import Link from "next/link"
import dynamic from "next/dynamic"
import { useMemo, useState } from "react"
import { Badge } from "@/components/Badge"
import { InfoTip } from "@/components/InfoTip"
import { AppShell } from "@/components/Nav"
import { ChartCardSkeleton } from "@/components/Skeletons"
import { formatKcal, formatShortDate } from "@/lib/format"
import type { BootstrapSnapshot } from "@/lib/offline-db"

const RiwayatBarChart = dynamic(() => import("@/components/charts/RiwayatBarChart"), {
  ssr: false,
  loading: () => <ChartCardSkeleton />,
})

export function RiwayatClient({ initialSnapshot }: { initialSnapshot: BootstrapSnapshot }) {
  const [range, setRange] = useState<7 | 30>(7)
  const targetKcal = initialSnapshot.target?.kcal ?? 2690

  const sliceDays = useMemo(() => {
    const all = initialSnapshot.history30d.days
    return range === 7 ? all.slice(-7) : all
  }, [initialSnapshot.history30d.days, range])

  const stats = useMemo(() => {
    const logged = sliceDays.filter((d) => d.hasEntries && d.totalKcal !== null)
    const sum = logged.reduce((acc, d) => acc + (d.totalKcal ?? 0), 0)
    return {
      loggedCount: logged.length,
      avgKcal: logged.length > 0 ? Math.round(sum / logged.length) : null,
    }
  }, [sliceDays])

  const chartData = useMemo(
    () =>
      sliceDays.map((d) => ({
        label: d.date.slice(5),
        fullDate: formatShortDate(d.date),
        kcal: d.hasEntries ? d.totalKcal : null,
        hasEntries: d.hasEntries,
      })),
    [sliceDays]
  )

  return (
    <AppShell
      userId={initialSnapshot.user.id}
      userName={initialSnapshot.user.name}
      userEmail={initialSnapshot.user.email}
    >
      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
          <div>
            <h1 className="type-page-title text-ink">Riwayat Asupan</h1>
            <p className="text-sm text-muted mt-1">
              Hari kosong ditandai &ldquo;tidak dicatat&rdquo; dan tidak menurunkan rata-rata harianmu.
            </p>
          </div>
          <div className="flex gap-2" role="group" aria-label="Pilih rentang hari">
            {([7, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setRange(days)}
                className={`min-h-[44px] px-5 text-sm font-bold border rounded-full cursor-pointer transition-colors ${
                  range === days
                    ? "bg-ink text-paper border-ink shadow-xs"
                    : "bg-paper text-ink border-line hover:border-violet"
                }`}
              >
                {days} hari
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-tint-amber rounded-3xl p-5">
            <p className="text-xs font-bold text-muted inline-flex items-center gap-1">
              <span>Rata-rata hari tercatat</span>
              <InfoTip
                title="Mengapa Hari Kosong Tidak Dihitung?"
                body="Jika ada hari ketika kamu lupa mencatat makan, hari itu tidak dianggap nol kalori agar rata-ratamu tetap jujur sesuai hari yang benar-benar kamu catat."
              />
            </p>
            <p className="mt-1 type-kpi-value text-ink">
              {stats.avgKcal !== null ? `${formatKcal(stats.avgKcal)} kkal` : "tidak dicatat"}
            </p>
          </div>
          <div className="bg-tint-sky rounded-3xl p-5">
            <p className="text-xs font-bold text-muted">Hari tercatat</p>
            <p className="mt-1 type-kpi-value text-ink">
              {stats.loggedCount} / {range} hari
            </p>
          </div>
          <div className="bg-tint-lavender rounded-3xl p-5">
            <p className="text-xs font-bold text-muted">Target harian</p>
            <p className="mt-1 type-kpi-value text-ink">
              {formatKcal(targetKcal)} kkal
            </p>
          </div>
        </div>

        <section className="bento-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="type-card-title text-ink">Grafik Kalori {range} Hari Terakhir</h2>
            <span className="text-xs font-semibold text-violet-deep">Garis putus = Target</span>
          </div>
          <RiwayatBarChart data={chartData} targetKcal={targetKcal} />
        </section>

        <section className="bento-card divide-y divide-line overflow-hidden">
          {sliceDays
            .slice()
            .reverse()
            .map((day) => (
              <Link
                key={day.date}
                href={`/?tanggal=${day.date}`}
                prefetch={false}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-mist/70 transition-colors cursor-pointer group"
              >
                <div>
                  <p className="text-base font-bold text-ink group-hover:text-violet-deep transition-colors">
                    {formatShortDate(day.date)}
                  </p>
                  <p className="text-xs text-muted tabular-nums">
                    {day.date} · <span className="font-semibold text-violet-deep">Buka catatan hari →</span>
                  </p>
                </div>

                {day.hasEntries && day.totalKcal !== null ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-extrabold text-ink tabular-nums">
                      {formatKcal(day.totalKcal)} kkal
                    </span>
                    <Badge variant="protein">P {day.proteinG}g</Badge>
                    <Badge variant="carbs">K {day.carbsG}g</Badge>
                    <Badge variant="fat">L {day.fatG}g</Badge>
                  </div>
                ) : (
                  <Badge variant="neutral">tidak dicatat</Badge>
                )}
              </Link>
            ))}
        </section>
      </div>
    </AppShell>
  )
}
