"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export function ProfileForm() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

  async function submit(formData: FormData) {
    setPending(true)
    setError("")
    const response = await fetch("/api/profile", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
      heightCm: formData.get("heightCm"), weightKg: formData.get("weightKg"), birthDate: formData.get("birthDate"),
      sex: formData.get("sex"), activity: Number(formData.get("activity")), surplusKcal: Number(formData.get("surplusKcal")), timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }) })
    const result = await response.json() as { error?: string }
    setPending(false)
    if (!response.ok) { setError(result.error ?? "Profil tidak bisa disimpan"); return }
    router.push("/")
    router.refresh()
  }

  return <form action={submit} className="flex flex-col gap-4">
    <label className="flex flex-col gap-2">Tinggi badan, cm<input required name="heightCm" type="number" min="120" max="230" className="h-12 rounded-base border border-line px-3 text-base" /></label>
    <label className="flex flex-col gap-2">Berat awal, kg<input required name="weightKg" inputMode="decimal" min="30" max="250" className="h-12 rounded-base border border-line px-3 text-base" /></label>
    <label className="flex flex-col gap-2">Tanggal lahir<input required name="birthDate" type="date" className="h-12 rounded-base border border-line px-3 text-base" /></label>
    <label className="flex flex-col gap-2">Jenis kelamin<select name="sex" className="h-12 rounded-base border border-line px-3 text-base" defaultValue="male"><option value="male">Pria</option><option value="female">Wanita</option></select></label>
    <label className="flex flex-col gap-2">Aktivitas<select name="activity" className="h-12 rounded-base border border-line px-3 text-base" defaultValue="1.55"><option value="1.2">Jarang olahraga</option><option value="1.375">Ringan</option><option value="1.55">Sedang</option><option value="1.725">Tinggi</option><option value="1.9">Sangat tinggi</option></select></label>
    <label className="flex flex-col gap-2">Surplus kalori<select name="surplusKcal" className="h-12 rounded-base border border-line px-3 text-base" defaultValue="300"><option value="250">+250 kkal</option><option value="300">+300 kkal</option><option value="500">+500 kkal</option></select></label>
    {error && <p className="text-danger" role="alert">{error}</p>}
    <button disabled={pending} className="h-12 rounded-base bg-ink px-4 font-bold text-paper disabled:opacity-60">{pending ? "Menyimpan" : "Lihat target"}</button>
  </form>
}
