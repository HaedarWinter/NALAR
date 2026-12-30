"use client"

import dynamic from "next/dynamic"
import { useMemo, useState } from "react"
import { Trash2, TrendingDown, TrendingUp } from "lucide-react"
import { Button } from "@/components/Button"
import { InfoTip } from "@/components/InfoTip"
import { Input } from "@/components/Input"
import { AppShell } from "@/components/Nav"
import { ChartCardSkeleton } from "@/components/Skeletons"
import { formatKcal, formatKg, formatShortDate, parseDecimalKg } from "@/lib/format"
import {
  enqueueOutbox,
  markBootstrapDirty,
  saveCachedBootstrap,
  type BootstrapSnapshot,
} from "@/lib/offline-db"

const BeratLineChart = dynamic(() => import("@/components/charts/BeratLineChart"), {
  ssr: false,
  loading: () => <ChartCardSkeleton />,
})

export function BeratClient({ initialSnapshot }: { initialSnapshot: BootstrapSnapshot }) {
  const [snapshot, setSnapshot] = useState(initialSnapshot)
  const [summary, setSummary] = useState(initialSnapshot.weighInSummary)
  const [prevInitialSnapshot, setPrevInitialSnapshot] = useState(initialSnapshot)
  if (initialSnapshot !== prevInitialSnapshot) {
    setPrevInitialSnapshot(initialSnapshot)
    setSnapshot(initialSnapshot)
    setSummary(initialSnapshot.weighInSummary)
  }
  const [weightInput, setWeightInput] = useState("")
  const [dateInput, setDateInput] = useState(initialSnapshot.today)
  const [saving, setSaving] = useState(false)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState("")
  const [toast, setToast] = useState("")

  const chartData = useMemo(
    () =>
      summary.weighIns
        .slice()
        .reverse()
        .slice(-14)
        .map((w) => ({
          label: w.localDate.slice(5),
          fullDate: formatShortDate(w.localDate),
          kg: w.weightKg,
        })),
    [summary.weighIns]
  )

  async function handleSaveWeight(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    const parsed = parseDecimalKg(weightInput)
    if (parsed === null || parsed < 30 || parsed > 250) {
      setError("Masukkan berat antara 30,0 sampai 250,0 kg (contoh: 55,4)")
      return
    }

    setSaving(true)
    const clientId = crypto.randomUUID()
    const payload = {
      clientId,
      localDate: dateInput,
      weightKg: Number(parsed.toFixed(1)),
    }

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      const res = await fetch("/api/weigh-ins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan berat badan")
        setSaving(false)
        return
      }
      setSummary(data.summary)
      const updated = { ...snapshot, weighInSummary: data.summary }
      setSnapshot(updated)
      void saveCachedBootstrap(updated)
      markBootstrapDirty()
      setWeightInput("")
      setToast("Timbangan tersimpan")
    } catch {
      await enqueueOutbox({
        clientId,
        userId: snapshot.user.id,
        kind: "weighin_upsert",
        payload,
      })
      setSummary((prev) => ({
        ...prev,
        weighIns: [
          {
            id: clientId,
            clientId,
            localDate: payload.localDate,
            weightKg: payload.weightKg,
            recordedAt: new Date().toISOString(),
          },
          ...prev.weighIns.filter((w) => w.localDate !== payload.localDate),
        ],
      }))
      setWeightInput("")
      setToast("Berat disimpan di HP. Akan dikirim otomatis saat online.")
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteWeighIn(weighInId: string) {
    setError("")
    const filtered = summary.weighIns.filter((w) => w.id !== weighInId)
    setSummary((prev) => ({ ...prev, weighIns: filtered }))
    const optimisticSnap = { ...snapshot, weighInSummary: { ...summary, weighIns: filtered } }
    setSnapshot(optimisticSnap)
    void saveCachedBootstrap(optimisticSnap)

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      const res = await fetch(`/api/weigh-ins/${encodeURIComponent(weighInId)}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal menghapus catatan timbang")
        return
      }
      if (data.summary) {
        setSummary(data.summary)
        const syncedSnap = { ...snapshot, weighInSummary: data.summary }
        setSnapshot(syncedSnap)
        void saveCachedBootstrap(syncedSnap)
      }
      markBootstrapDirty()
      setToast("Catatan timbang dihapus")
    } catch {
      await enqueueOutbox({
        clientId: crypto.randomUUID(),
        userId: snapshot.user.id,
        kind: "weighin_delete",
        payload: { weighInId },
      })
      setToast("Penghapusan disimpan di HP")
    }
  }

  async function handleApplySuggestion() {
    setApplying(true)
    setError("")
    try {
      const res = await fetch("/api/targets/suggestion", { method: "POST" })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal memperbarui target")
        setApplying(false)
        return
      }
      setToast(`Target diperbarui ke ${formatKcal(data.target.kcal)} kkal/hari`)
      markBootstrapDirty()
      setSummary((prev) => ({
        ...prev,
        currentTargetKcal: data.target.kcal,
        suggestion: {
          ...prev.suggestion,
          status: "cooldown",
          deltaKcal: 0,
          message: "Target baru saja disesuaikan hari ini.",
        },
      }))
    } catch {
      setError("Koneksi internet dibutuhkan untuk memperbarui target resmi")
    } finally {
      setApplying(false)
    }
  }

  const sug = summary.suggestion

  return (
    <AppShell
      userId={snapshot.user.id}
      userName={snapshot.user.name}
      userEmail={snapshot.user.email}
    >
      <div className="space-y-6">
        <header className="pb-4 border-b border-line">
          <h1 className="type-page-title text-ink">
            Berat & Saran Target
          </h1>
          <p className="text-sm text-muted mt-1">
            Timbang di pagi hari sebelum makan agar angkanya konsisten. Pakai tanda koma untuk angka desimal (contoh: 55,4).
          </p>
        </header>

        {toast && (
          <div role="status" className="rounded-2xl bg-amber px-4 py-3 text-sm font-bold text-ink">
            {toast}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6 items-start">
          {/* Left: Form + Suggestion Card */}
          <div className="space-y-5">
            <section className="bento-card p-5 space-y-4">
              <h2 className="type-card-title text-ink pb-2 border-b border-line">
                Catat Timbang Pagi
              </h2>
              <form onSubmit={handleSaveWeight} className="space-y-3">
                <Input
                  label="Berat badan, kg"
                  name="weightKg"
                  type="text"
                  inputMode="decimal"
                  placeholder="Contoh: 55,4"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  required
                />
                <Input
                  label="Tanggal"
                  name="localDate"
                  type="date"
                  value={dateInput}
                  onChange={(e) => setDateInput(e.target.value)}
                  required
                />
                {error && (
                  <p role="alert" className="text-sm font-bold text-danger">
                    {error}
                  </p>
                )}
                <Button type="submit" loading={saving} variant="amber" className="w-full">
                  Simpan timbang
                </Button>
              </form>
            </section>

            <section className="bento-card p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-line">
                <h2 className="type-card-title text-ink inline-flex items-center gap-1.5">
                  <span>Evaluasi Mingguan</span>
                  <InfoTip
                    title="Mengapa Membandingkan Rata-Rata 7 Hari?"
                    body="Berat badan harian normal naik-turun karena air atau jadwal makan. Rata-rata 7 hari memberi gambaran kemajuan yang lebih tenang dan akurat."
                  />
                </h2>
                {sug.deltaKcal > 0 && <TrendingUp className="size-5 text-leaf" aria-hidden="true" />}
                {sug.deltaKcal < 0 && <TrendingDown className="size-5 text-coral" aria-hidden="true" />}
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-tint-sky rounded-2xl p-3">
                  <p className="text-xs text-muted">Rata-rata 7 hari ini</p>
                  <p className="font-extrabold text-ink tabular-nums mt-0.5">
                    {sug.currentAvgKg !== null ? `${formatKg(sug.currentAvgKg)} kg` : "belum cukup"}
                  </p>
                </div>
                <div className="bg-tint-lavender rounded-2xl p-3">
                  <p className="text-xs text-muted">Rata-rata 7 hari lalu</p>
                  <p className="font-extrabold text-ink tabular-nums mt-0.5">
                    {sug.previousAvgKg !== null ? `${formatKg(sug.previousAvgKg)} kg` : "belum cukup"}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-ink">{sug.message}</p>

              {(sug.status === "increase" || sug.status === "decrease") && (
                <Button
                  type="button"
                  variant="violet"
                  loading={applying}
                  onClick={() => void handleApplySuggestion()}
                  className="w-full"
                >
                  Terapkan {sug.deltaKcal > 0 ? `+${sug.deltaKcal}` : sug.deltaKcal} kkal (
                  {formatKcal(sug.suggestedTargetKcal)} kkal)
                </Button>
              )}
            </section>
          </div>

          {/* Right: Chart & Log List */}
          <div className="space-y-5">
            <section className="bento-card p-5 space-y-4">
              <h2 className="type-card-title text-ink">Grafik Perkembangan Berat (14 Hari)</h2>
              {chartData.length === 0 ? (
                <p className="text-sm text-muted py-10">
                  Belum ada catatan timbangan. Mulai catat berat badan pertamamu di sebelah kiri.
                </p>
              ) : (
                <>
                  {chartData.length === 1 && (
                    <p className="rounded-2xl bg-tint-amber px-3.5 py-2.5 text-xs font-semibold text-ink">
                      Baru ada 1 titik timbang. Catat minimal 2 hari agar garis perkembangan beratmu terlihat.
                    </p>
                  )}
                  <BeratLineChart data={chartData} />
                </>
              )}
            </section>

            <section className="bento-card divide-y divide-line overflow-hidden">
              <div className="p-4 type-card-title text-ink bg-mist/60 border-b border-line">
                Riwayat Timbang
              </div>
              {summary.weighIns.length === 0 ? (
                <p className="p-4 text-sm text-muted">Belum ada catatan timbang.</p>
              ) : (
                summary.weighIns.map((w) => (
                  <div key={w.id} className="p-4 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-ink">
                      {formatShortDate(w.localDate)}{" "}
                      <span className="text-xs text-muted">({w.localDate})</span>
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-base font-extrabold text-ink tabular-nums">
                        {formatKg(w.weightKg)} kg
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDeleteWeighIn(w.id)}
                        aria-label={`Hapus timbangan ${w.localDate}`}
                        className="inline-flex size-8 items-center justify-center rounded-full text-muted hover:text-danger hover:bg-mist cursor-pointer"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  )
}
