"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown, ChevronUp } from "lucide-react"
import { Button } from "@/components/Button"
import { InfoTip } from "@/components/InfoTip"
import { Input } from "@/components/Input"
import { LabelGiziCard } from "@/components/LabelGiziCard"
import { NalarLogo } from "@/components/nalar-logo"
import { calcTarget, getGoalMode, GOAL_PRESETS, type GoalMode } from "@/domain/target"
import { formatKcal } from "@/lib/format"

interface ProfileFormProps {
  inviteVerified: boolean
  defaultTimezone: string
}

const activityOptions = [
  { value: 1.2, label: "Sangat ringan (kerja duduk, jarang olahraga)" },
  { value: 1.375, label: "Ringan (olahraga 1-3 hari/minggu)" },
  { value: 1.55, label: "Sedang (latihan 3-5 hari/minggu)" },
  { value: 1.725, label: "Tinggi (latihan intens 6-7 hari/minggu)" },
]

const GOAL_ORDER: GoalMode[] = ["lose", "maintain", "gain"]

export function ProfileForm({ inviteVerified: initialVerified, defaultTimezone }: ProfileFormProps) {
  const router = useRouter()
  const [inviteVerified, setInviteVerified] = useState(initialVerified)
  const [inviteCode, setInviteCode] = useState("")
  const [inviteError, setInviteError] = useState("")
  const [inviteLoading, setInviteLoading] = useState(false)

  const [heightCm, setHeightCm] = useState("175")
  const [weightKg, setWeightKg] = useState("55")
  const [birthDate, setBirthDate] = useState("2004-06-15")
  const [sex, setSex] = useState<"male" | "female">("male")
  const [activity, setActivity] = useState(1.55)
  const [surplusKcal, setSurplusKcal] = useState(300)
  const [showCustomSurplus, setShowCustomSurplus] = useState(false)
  const [timezone, setTimezone] = useState(defaultTimezone || "Asia/Jakarta")
  const [geminiApiKey, setGeminiApiKey] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const preview = useMemo(() => {
    try {
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(new Date())
      return calcTarget(
        {
          heightCm: Number(heightCm),
          weightKg,
          birthDate,
          sex,
          activity,
          surplusKcal,
        },
        today
      )
    } catch {
      return null
    }
  }, [heightCm, weightKg, birthDate, sex, activity, surplusKcal, timezone])

  async function handleInviteSubmit(e: React.FormEvent) {
    e.preventDefault()
    setInviteError("")
    setInviteLoading(true)
    try {
      const res = await fetch("/api/auth/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inviteCode }),
      })
      const data = await res.json()
      if (!res.ok) {
        setInviteError(data.error || "Kode undangan salah")
        setInviteLoading(false)
        return
      }
      setInviteVerified(true)
      router.refresh()
    } catch {
      setInviteError("Gagal memverifikasi kode undangan")
    } finally {
      setInviteLoading(false)
    }
  }

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heightCm: Number(heightCm),
          weightKg,
          birthDate,
          sex,
          activity,
          surplusKcal,
          timezone,
          geminiApiKey: geminiApiKey.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Data profil belum valid")
        setLoading(false)
        return
      }
      router.push("/")
      router.refresh()
    } catch {
      setError("Gagal menyimpan profil. Cek koneksi internetmu.")
      setLoading(false)
    }
  }

  if (!inviteVerified) {
    return (
      <div className="min-h-screen hero-lavender flex flex-col justify-center px-4 py-8">
        <div className="mx-auto w-full max-w-[420px] space-y-5">
          <div className="flex justify-center">
            <NalarLogo href="/" size="lg" />
          </div>
          <div className="bento-card p-6 space-y-4">
            <div className="pb-3 border-b border-line">
              <h1 className="type-page-title text-ink">Masukkan Kode Undangan</h1>
              <p className="mt-1 text-sm text-muted">
                Akun Google kamu sudah terhubung. Masukkan kode undangan untuk mulai memakai NALAR.
              </p>
            </div>
            <form onSubmit={handleInviteSubmit} className="space-y-4">
              <Input
                label="Kode undangan"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="Masukkan kode undangan"
                required
              />
              {inviteError && (
                <p role="alert" className="text-sm font-bold text-danger">
                  {inviteError}
                </p>
              )}
              <Button type="submit" variant="leaf" loading={inviteLoading} className="w-full">
                Aktifkan Akun
              </Button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-mist px-4 py-8">
      <div className="mx-auto max-w-[960px] space-y-6">
        <header className="flex items-center justify-between pb-4 border-b border-line">
          <NalarLogo href="/" size="md" />
          <span className="text-xs font-bold text-muted">Langkah 1 dari 1 · Hitung Target</span>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-start">
          <section className="bento-card p-6 space-y-5">
            <div className="pb-3 border-b border-line">
              <h1 className="type-page-title text-ink">
                Mulai atur targetmu
              </h1>
              <p className="mt-1 text-sm text-muted">
                Data tubuh dipakai menghitung perkiraan kalori dan pembagian nutrisi harianmu secara otomatis.
              </p>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Tinggi badan, cm"
                  name="heightCm"
                  type="number"
                  min={120}
                  max={230}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  required
                />
                <Input
                  label="Berat awal, kg"
                  name="weightKg"
                  type="text"
                  inputMode="decimal"
                  placeholder="55,4"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Tanggal lahir"
                  name="birthDate"
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  required
                />
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="sex-select" className="text-sm font-medium text-ink">
                    Jenis kelamin biologis
                  </label>
                  <select
                    id="sex-select"
                    value={sex}
                    onChange={(e) => setSex(e.target.value as "male" | "female")}
                    className="h-12 w-full bg-mist px-3 text-base text-ink border border-line rounded-2xl focus:bg-paper focus:outline-3 focus:outline-violet/20 focus:border-violet"
                  >
                    <option value="male">Laki-laki</option>
                    <option value="female">Perempuan</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="activity-select" className="text-sm font-semibold text-ink">
                  Tingkat aktivitas harian
                </label>
                <select
                  id="activity-select"
                  value={activity}
                  onChange={(e) => setActivity(Number(e.target.value))}
                  className="h-12 w-full bg-mist px-3 text-base text-ink border border-line rounded-2xl focus:bg-paper focus:outline-3 focus:outline-violet/20 focus:border-violet"
                >
                  {activityOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2.5 sm:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink inline-flex items-center gap-1.5">
                      <span>Tujuan utamamu</span>
                      <InfoTip
                        title="Memilih Tujuan Kalori"
                        body="Turun berat mengurangi sekitar 350 kkal per hari. Jaga berat menyeimbangkan kebutuhan harianmu. Naik berat menambah sekitar 300 kkal per hari."
                      />
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCustomSurplus((v) => !v)}
                      aria-expanded={showCustomSurplus}
                      className="text-xs font-semibold text-violet hover:underline inline-flex items-center gap-1 min-h-[32px]"
                    >
                      <span>{showCustomSurplus ? "Tutup angka khusus" : "Atur angka sendiri"}</span>
                      {showCustomSurplus ? (
                        <ChevronUp className="size-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="size-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {GOAL_ORDER.map((mode) => {
                      const preset = GOAL_PRESETS[mode]
                      const active = getGoalMode(surplusKcal) === mode
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setSurplusKcal(preset.defaultDelta)}
                          aria-pressed={active}
                          className={`rounded-2xl border p-3 text-left transition-colors ${
                            active
                              ? "border-ink bg-lime/25"
                              : "border-line bg-mist hover:bg-paper"
                          }`}
                        >
                          <div className="text-sm font-extrabold text-ink">{preset.shortLabel}</div>
                          <div className="mt-0.5 text-[11px] font-semibold text-muted">
                            {preset.defaultDelta > 0
                              ? `+${preset.defaultDelta} kkal/hari`
                              : preset.defaultDelta === 0
                                ? "0 kkal (seimbang)"
                                : `${preset.defaultDelta} kkal/hari`}
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  <p className="text-xs text-muted">
                    {GOAL_PRESETS[getGoalMode(surplusKcal)].description}
                  </p>

                  {showCustomSurplus && (
                    <Input
                      label="Tambahan atau pengurangan kalori harian, kkal"
                      type="number"
                      min={-500}
                      max={1000}
                      value={surplusKcal}
                      onChange={(e) => setSurplusKcal(Number(e.target.value) || 0)}
                      hint="Isi angka negatif (-500 sampai -50) untuk turun berat, 0 untuk jaga, atau positif (+100 sampai +1000) untuk naik."
                    />
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="timezone-select" className="text-sm font-semibold text-ink">
                    Zona waktu
                  </label>
                  <select
                    id="timezone-select"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="h-12 w-full bg-mist px-3 text-base text-ink border border-line rounded-2xl focus:bg-paper focus:outline-3 focus:outline-violet/20 focus:border-violet"
                  >
                    <option value="Asia/Jakarta">WIB · Asia/Jakarta</option>
                    <option value="Asia/Makassar">WITA · Asia/Makassar</option>
                    <option value="Asia/Jayapura">WIT · Asia/Jayapura</option>
                  </select>
                </div>
              </div>

              <Input
                label="Kunci Google Gemini (opsional sekarang)"
                name="geminiApiKey"
                type="password"
                autoComplete="off"
                placeholder="AIzaSy... (bisa diisi nanti di halaman Saya)"
                hint="Dipakai kalau kamu mau memakai fitur Foto Makanan Pintar. Tersimpan aman di server."
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
              />

              {error && (
                <div
                  role="alert"
                  className="border border-danger/40 bg-tint-coral p-3 text-sm font-bold text-danger rounded-2xl"
                >
                  {error}
                </div>
              )}

              <Button type="submit" loading={loading} variant="leaf" className="w-full">
                Lihat target
              </Button>
            </form>
          </section>

          <aside className="space-y-4">
            <h2 className="text-lg font-bold text-ink">Pratinjau Target Harianmu</h2>
            {preview ? (
              <LabelGiziCard
                title="Target Awal"
                dateLabel={
                  surplusKcal > 0
                    ? `+${formatKcal(surplusKcal)} kkal/hari`
                    : surplusKcal < 0
                      ? `${formatKcal(surplusKcal)} kkal/hari`
                      : "Seimbang (0 kkal)"
                }
                targetKcal={preview.kcal}
                eatenKcal={0}
                remainingKcal={preview.kcal}
                overKcal={0}
                protein={{ eaten: 0, target: preview.proteinG }}
                carbs={{ eaten: 0, target: preview.carbsG }}
                fat={{ eaten: 0, target: preview.fatG }}
              />
            ) : (
              <div className="bento-card p-5 text-sm text-muted">
                Masukkan tinggi (120–230 cm), berat (30–250 kg), dan usia (18–80 tahun) untuk melihat hitungannya.
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
