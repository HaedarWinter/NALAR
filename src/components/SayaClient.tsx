"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  ChevronDown,
  ChevronUp,
  Download,
  KeyRound,
  Lock,
  LogOut,
  ShieldAlert,
  Trash2,
} from "lucide-react"
import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { InfoTip } from "@/components/InfoTip"
import { Input } from "@/components/Input"
import { AppShell } from "@/components/Nav"
import { SLOT_KEYS, SLOT_LABELS, type SlotSplit } from "@/domain/slots"
import { getGoalMode, GOAL_PRESETS, type GoalMode } from "@/domain/target"
import { authClient } from "@/lib/auth-client"
import {
  clearUserOfflineData,
  markBootstrapDirty,
  type BootstrapSnapshot,
} from "@/lib/offline-db"
import { GEMINI_MODELS } from "@/server/ai/models"
import { isDemoAccountEmail } from "@/server/demo-policy"

export function SayaClient({ initialSnapshot }: { initialSnapshot: BootstrapSnapshot }) {
  const router = useRouter()
  const prof = initialSnapshot.profile!
  const isDemo = isDemoAccountEmail(initialSnapshot.user.email)

  const [heightCm, setHeightCm] = useState(String(prof.heightCm))
  const [weightKg, setWeightKg] = useState(String(prof.startWeightKg).replace(".", ","))
  const [activity, setActivity] = useState(String(prof.activity))
  const [surplusKcal, setSurplusKcal] = useState(String(prof.surplusKcal))
  const [showCustomSurplus, setShowCustomSurplus] = useState(
    ![-350, 0, 300].includes(prof.surplusKcal)
  )
  const [profileSaving, setProfileSaving] = useState(false)

  const [slotSplit, setSlotSplit] = useState<SlotSplit>(prof.slotSplit)
  const [slotSaving, setSlotSaving] = useState(false)

  const [aiStatus, setAiStatus] = useState(initialSnapshot.aiStatus)
  const [newApiKey, setNewApiKey] = useState("")
  const [selectedModel, setSelectedModel] = useState(initialSnapshot.aiStatus.preferredModel)
  const [keySaving, setKeySaving] = useState(false)

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordSaving, setPasswordSaving] = useState(false)

  const [deleteConfirm, setDeleteConfirm] = useState("")
  const [deletingAccount, setDeletingAccount] = useState(false)

  const [toast, setToast] = useState("")
  const [error, setError] = useState("")

  const slotTotal = SLOT_KEYS.reduce((s, k) => s + (Number(slotSplit[k]) || 0), 0)

  async function saveProfileSettings(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setToast("")
    setProfileSaving(true)
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heightCm: Number(heightCm),
          weightKg,
          birthDate: prof.birthDate,
          sex: prof.sex,
          activity: Number(activity),
          surplusKcal: Number(surplusKcal),
          timezone: prof.timezone,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan profil")
      } else {
        markBootstrapDirty()
        setToast("Profil & target harian diperbarui")
        router.refresh()
      }
    } catch {
      setError("Koneksi bermasalah saat menyimpan profil")
    } finally {
      setProfileSaving(false)
    }
  }

  async function saveSlots(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setToast("")
    if (Math.abs(slotTotal - 100) > 0.01) {
      setError("Total persentase 5 slot makan harus tepat 100%")
      return
    }
    setSlotSaving(true)
    try {
      const res = await fetch("/api/profile/slots", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(slotSplit),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan pembagian slot")
      } else {
        markBootstrapDirty()
        setToast("Pembagian 5 slot tersimpan")
        router.refresh()
      }
    } catch {
      setError("Gagal terhubung ke server")
    } finally {
      setSlotSaving(false)
    }
  }

  async function saveAiSettings(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setToast("")
    setKeySaving(true)
    try {
      const res = await fetch("/api/settings/ai-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apiKey: newApiKey.trim() || undefined,
          preferredModel: selectedModel,
          testConnection: Boolean(newApiKey.trim()),
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "API key ditolak. Cek di Saya -> API key.")
      } else {
        setAiStatus(data)
        setNewApiKey("")
        markBootstrapDirty()
        setToast("Pengaturan Google Gemini tersimpan dengan aman")
      }
    } catch {
      setError("Gagal menguji API key Gemini")
    } finally {
      setKeySaving(false)
    }
  }

  async function removeAiKey() {
    setError("")
    setKeySaving(true)
    try {
      await fetch("/api/settings/ai-key", { method: "DELETE" })
      setAiStatus((prev) => ({ ...prev, hasKey: false, keyLast4: null }))
      markBootstrapDirty()
      setToast("API key dihapus dari server")
    } finally {
      setKeySaving(false)
    }
  }

  async function handleSignOut() {
    await clearUserOfflineData(initialSnapshot.user.id)
    await authClient.signOut()
    router.push("/masuk")
    router.refresh()
  }

  async function handleDeleteAccount(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setDeletingAccount(true)
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: deleteConfirm.trim() }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Ketik HAPUS dengan benar")
        setDeletingAccount(false)
        return
      }
      await clearUserOfflineData(initialSnapshot.user.id)
      router.push("/masuk")
      router.refresh()
    } catch {
      setError("Gagal menghapus akun")
      setDeletingAccount(false)
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setToast("")
    if (isDemo) {
      setError("Password akun demo tidak dapat diubah.")
      return
    }
    if (newPassword.length < 10) {
      setError("Password baru minimal 10 karakter.")
      return
    }
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password baru belum cocok.")
      return
    }
    setPasswordSaving(true)
    try {
      const res = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      })
      if (res.error) {
        setError(res.error.message || "Gagal mengubah password. Periksa password lama.")
        return
      }
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setToast("Password diperbarui dan sesi perangkat lain dikeluarkan.")
    } catch {
      setError("Gagal terhubung ke server saat mengubah password.")
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <AppShell
      userId={initialSnapshot.user.id}
      userName={initialSnapshot.user.name}
      userEmail={initialSnapshot.user.email}
    >
      <div className="mx-auto max-w-[760px] space-y-6">
        <header className="pb-4 border-b border-line flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="type-page-title text-ink">
              {initialSnapshot.user.name}
            </h1>
            <p className="text-sm text-muted">{initialSnapshot.user.email}</p>
          </div>
          <Button variant="secondary" onClick={() => void handleSignOut()}>
            <LogOut className="size-4" aria-hidden="true" />
            <span>Keluar</span>
          </Button>
        </header>

        {toast && (
          <div role="status" className="rounded-2xl bg-amber px-4 py-3 text-sm font-bold text-ink">
            {toast}
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-2xl border border-danger/40 bg-tint-coral px-4 py-3 text-sm font-bold text-danger">
            {error}
          </div>
        )}

        <nav aria-label="Lompat ke bagian" className="flex flex-wrap gap-2">
          {[
            { href: "#profil", label: "Profil & Tujuan" },
            { href: "#slot", label: "5 Waktu Makan" },
            { href: "#gemini", label: "Kunci Gemini" },
            { href: "#keamanan", label: "Password" },
            { href: "#akun", label: "Unduh & Akun" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="inline-flex min-h-[36px] items-center rounded-full border border-line bg-paper px-3.5 text-xs font-bold text-ink hover:border-violet hover:bg-mist transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Section 1: Profile & Target */}
        <section id="profil" className="bento-card p-5 sm:p-6 space-y-4 scroll-mt-4">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-line">
            <h2 className="type-card-title text-ink inline-flex items-center gap-1.5">
              <span>Profil & Target Kalori</span>
              <InfoTip
                title="Target Harian Otomatis"
                body="Target dihitung dari tinggi, berat, usia, dan aktivitas harianmu, lalu disesuaikan dengan tujuan berat badan."
              />
            </h2>
            <Badge variant="soft-lime">
              {GOAL_PRESETS[getGoalMode(Number(surplusKcal) || 0)].shortLabel}
            </Badge>
          </div>
          <form onSubmit={saveProfileSettings} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Tinggi badan, cm"
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
              />
              <Input
                label="Berat acuan, kg"
                type="text"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="saya-activity" className="text-sm font-semibold text-ink">
                Aktivitas harian
              </label>
              <select
                id="saya-activity"
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                className="h-12 bg-mist px-3 text-base border border-line rounded-2xl focus:bg-paper focus:outline-3 focus:outline-violet/20 focus:border-violet"
              >
                <option value="1.2">Sangat ringan (kerja duduk, jarang olahraga)</option>
                <option value="1.375">Ringan (olahraga 1-3 hari/minggu)</option>
                <option value="1.55">Sedang (olahraga 3-5 hari/minggu)</option>
                <option value="1.725">Tinggi (olahraga rutin 6-7 hari/minggu)</option>
              </select>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink inline-flex items-center gap-1.5">
                  <span>Tujuan berat badan</span>
                  <InfoTip
                    title="Mengubah Tujuan Kapan Saja"
                    body="Pilih Turun, Jaga, atau Naik. Sistem akan langsung menghitung ulang batas aman minimal 1.200 kkal/hari dan membarui saran timbangan."
                  />
                </span>
                <button
                  type="button"
                  onClick={() => setShowCustomSurplus((v) => !v)}
                  aria-expanded={showCustomSurplus}
                  className="text-xs font-semibold text-violet hover:underline inline-flex items-center gap-1 min-h-[32px]"
                >
                  <span>{showCustomSurplus ? "Tutup angka sendiri" : "Atur angka sendiri"}</span>
                  {showCustomSurplus ? (
                    <ChevronUp className="size-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="size-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(["lose", "maintain", "gain"] as GoalMode[]).map((mode) => {
                  const preset = GOAL_PRESETS[mode]
                  const active = getGoalMode(Number(surplusKcal) || 0) === mode
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSurplusKcal(String(preset.defaultDelta))}
                      aria-pressed={active}
                      className={`rounded-2xl border p-3 text-left transition-colors ${
                        active ? "border-ink bg-lime/25" : "border-line bg-mist hover:bg-paper"
                      }`}
                    >
                      <div className="text-sm font-extrabold text-ink">{preset.shortLabel}</div>
                      <div className="mt-0.5 text-[11px] font-semibold text-muted">
                        {preset.rangeLabel}
                      </div>
                    </button>
                  )
                })}
              </div>

              {showCustomSurplus && (
                <Input
                  label="Tambahan atau pengurangan kalori harian, kkal"
                  type="number"
                  min={-500}
                  max={1000}
                  value={surplusKcal}
                  onChange={(e) => setSurplusKcal(e.target.value)}
                />
              )}
            </div>

            <Button type="submit" variant="leaf" loading={profileSaving}>
              Simpan & Hitung Ulang Target
            </Button>
          </form>
        </section>

        {/* Section 2: 5 Slot Makan Split */}
        <section id="slot" className="bento-card p-5 sm:p-6 space-y-4 scroll-mt-4">
          <div className="flex items-center justify-between pb-2 border-b border-line">
            <h2 className="type-card-title text-ink inline-flex items-center gap-1.5">
              <span>Pembagian 5 Waktu Makan</span>
              <InfoTip
                title="Pembagian Fleksibel"
                body="Ini hanya panduan agar kalori harian terbagi merata dari pagi sampai malam. Kalau satu waktu terlewat, kamu bebas memindahkannya ke waktu lain."
              />
            </h2>
            <Badge variant={Math.abs(slotTotal - 100) <= 0.01 ? "neutral" : "danger"}>
              Total: {slotTotal}%
            </Badge>
          </div>
          <form onSubmit={saveSlots} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {SLOT_KEYS.map((key) => (
                <Input
                  key={key}
                  label={SLOT_LABELS[key]}
                  type="number"
                  min={0}
                  max={100}
                  value={slotSplit[key]}
                  onChange={(e) =>
                    setSlotSplit((prev) => ({
                      ...prev,
                      [key]: Number(e.target.value) || 0,
                    }))
                  }
                />
              ))}
            </div>
            <Button type="submit" loading={slotSaving} variant="secondary">
              Simpan Pembagian Slot
            </Button>
          </form>
        </section>

        {/* Section 3: Google Gemini Key */}
        <section id="gemini" className="bento-card p-5 sm:p-6 space-y-4 scroll-mt-4">
          <div className="flex items-center justify-between pb-2 border-b border-line">
            <h2 className="type-card-title text-ink flex items-center gap-2">
              <KeyRound className="size-5 text-violet" aria-hidden="true" />
              <span>Kunci Google Gemini</span>
              <InfoTip
                title="Mengapa Memakai Kunci Sendiri?"
                body="Agar NALAR tetap gratis tanpa biaya langganan, setiap orang memakai kunci gratis dari Google AI Studio untuk fitur scan foto makanan."
              />
            </h2>
            {aiStatus.hasKey ? (
              <Badge variant="soft-lime">Aktif (••••{aiStatus.keyLast4})</Badge>
            ) : (
              <Badge variant="warning">Belum diisi</Badge>
            )}
          </div>

          <div className="space-y-1.5 text-sm text-muted leading-relaxed">
            <p>
              Catatan privasi Google Gemini: layanan gratis dari Google AI Studio dapat memproses foto yang dikirim sesuai kebijakan Google. Hindari memfoto dokumen atau hal pribadi selain makananmu. Kunci milikmu disimpan terenkripsi dengan aman dan tidak pernah ditampilkan kembali.
            </p>
            <p>
              <Link
                href="/panduan#gemini"
                className="font-semibold text-violet hover:underline"
              >
                Lihat panduan cara membuat Kunci Gemini gratis →
              </Link>
            </p>
          </div>

          <form onSubmit={saveAiSettings} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="model-select" className="text-sm font-semibold text-ink">
                Pilihan model AI
              </label>
              <select
                id="model-select"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="h-12 bg-mist px-3 text-base border border-line rounded-2xl focus:bg-paper focus:outline-3 focus:outline-violet/20 focus:border-violet"
              >
                {GEMINI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Kunci API baru (kosongkan jika hanya mengganti pilihan)"
              type="password"
              autoComplete="off"
              placeholder="AIzaSy..."
              value={newApiKey}
              onChange={(e) => setNewApiKey(e.target.value)}
            />

            <div className="flex flex-wrap gap-3">
              <Button type="submit" loading={keySaving} variant="amber" disabled={isDemo}>
                Simpan & Uji Koneksi
              </Button>
              {aiStatus.hasKey && !isDemo && (
                <Button type="button" variant="danger" onClick={() => void removeAiKey()}>
                  Hapus Kunci
                </Button>
              )}
            </div>
            {isDemo && (
              <p className="text-xs font-semibold text-muted">
                Mode Demo: pengaturan Kunci Gemini dibekukan agar pengunjung tidak saling menimpa kunci pribadi.
              </p>
            )}
          </form>
        </section>

        {/* Section 3b: Keamanan & Ubah Password */}
        <section id="keamanan" className="bento-card p-5 sm:p-6 space-y-4 scroll-mt-4">
          <div className="flex items-center justify-between pb-2 border-b border-line">
            <h2 className="type-card-title text-ink flex items-center gap-2">
              <Lock className="size-5 text-violet" aria-hidden="true" />
              <span>Keamanan & Ubah Password</span>
            </h2>
          </div>

          {isDemo ? (
            <p className="text-sm text-muted">
              Pengaturan password dinonaktifkan pada akun demo bersama. Jika memakai akun pribadi atau lupa kata sandi, minta pemilik aplikasi menjalankan reset akun lewat konsol admin.
            </p>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-4">
              <Input
                label="Password saat ini"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Password baru (min. 10 karakter)"
                  type="password"
                  autoComplete="new-password"
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
                <Input
                  label="Ulangi password baru"
                  type="password"
                  autoComplete="new-password"
                  minLength={10}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" variant="secondary" loading={passwordSaving}>
                Perbarui Password
              </Button>
            </form>
          )}
        </section>

        {/* Section 4: Export & Danger Zone */}
        <section id="akun" className="bento-card p-5 sm:p-6 space-y-5 scroll-mt-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-line">
            <div>
              <h2 className="type-card-title text-ink">Unduh Catatan (CSV)</h2>
              <p className="text-sm text-muted">
                Simpan seluruh riwayat makan dan timbanganmu ke file yang bisa dibuka di Excel.
              </p>
            </div>
            <a
              href="/api/export"
              download
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 bg-paper text-ink border border-line font-bold rounded-full hover:border-violet hover:bg-mist transition-colors"
            >
              <Download className="size-4" aria-hidden="true" />
              <span>Unduh CSV</span>
            </a>
          </div>

          <form onSubmit={handleDeleteAccount} className="space-y-3">
            <div className="flex items-center gap-2 text-danger">
              <ShieldAlert className="size-5" aria-hidden="true" />
              <h2 className="type-card-title">Hapus Akun Permanen</h2>
            </div>
            {isDemo ? (
              <p className="text-sm text-muted">
                Mode Demo aktif: penghapusan akun permanen dikunci supaya akun contoh tetap siap dipakai pengunjung berikutnya. Gunakan tombol <strong>Reset Data Demo</strong> di atas halaman jika ingin mengembalikan data awal.
              </p>
            ) : (
              <>
                <p className="text-sm text-muted">
                  Menghapus profil, target, riwayat makan, favorit, dan API key secara permanen. Ketik{" "}
                  <strong className="text-ink">HAPUS</strong> untuk konfirmasi.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                  <div className="flex-1">
                    <Input
                      label="Konfirmasi penghapusan"
                      placeholder="Ketik HAPUS"
                      value={deleteConfirm}
                      onChange={(e) => setDeleteConfirm(e.target.value)}
                    />
                  </div>
                  <Button type="submit" variant="danger" loading={deletingAccount}>
                    <Trash2 className="size-4" aria-hidden="true" />
                    <span>Hapus Akun</span>
                  </Button>
                </div>
              </>
            )}
          </form>
        </section>
      </div>
    </AppShell>
  )
}
