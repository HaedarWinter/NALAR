"use client"

import { useState, useRef } from "react"

type Slot = "breakfast" | "lunch" | "dinner" | "snack"

interface MealFormProps {
  onSuccess: () => void
}

async function resizeAndCompress(file: File, maxDim = 1024, maxBytes = 500 * 1024): Promise<string> {
  const img = await createImageBitmap(file)
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height))
  const w = Math.round(img.width * scale)
  const h = Math.round(img.height * scale)
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(img, 0, 0, w, h)
  let quality = 0.8
  let base64: string
  while (quality > 0.1) {
    base64 = canvas.toDataURL("image/jpeg", quality)
    const byteLen = Math.ceil((base64.length - 23) * 0.75)
    if (byteLen <= maxBytes) return base64
    quality -= 0.1
  }
  throw new Error("Tidak dapat mengompres gambar di bawah 500KB")
}

export function MealForm({ onSuccess }: MealFormProps) {
  const [food, setFood] = useState("")
  const [kcal, setKcal] = useState("")
  const [slot, setSlot] = useState<Slot>("breakfast")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    try {
      const base64 = await resizeAndCompress(file)
      setPhoto(base64)
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal memproses foto"
      setError(message)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!food.trim() || !kcal) return

    setLoading(true)
    setError(null)

    const clientId = crypto.randomUUID()
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const eatenAt = new Date().toISOString()
    const source = photo ? "photo" : "manual"

    try {
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId,
          eatenAt,
          timezone,
          slot,
          source,
          items: [
            {
              food: food.trim(),
              kcal: parseInt(kcal, 10),
              proteinG: 0,
              carbsG: 0,
              fatG: 0,
            },
          ],
          photo: photo || undefined,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error || "Gagal menyimpan")
        return
      }

      setFood("")
      setKcal("")
      setPhoto(null)
      if (fileRef.current) fileRef.current.value = ""
      onSuccess()
    } catch {
      setError("Gagal menyimpan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {error && <p className="text-danger text-sm">{error}</p>}
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Nama makanan"
          value={food}
          onChange={(e) => setFood(e.target.value)}
          className="flex-1 rounded-base border-2 border-ink bg-paper px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-turmeric"
          required
          aria-label="Nama makanan"
        />
        <input
          type="number"
          placeholder="kkal"
          value={kcal}
          onChange={(e) => setKcal(e.target.value)}
          className="w-24 rounded-base border-2 border-ink bg-paper px-3 py-3 text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-turmeric"
          required
          min={0}
          aria-label="Kalori, kkal"
        />
      </div>
      <div className="flex gap-2">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png"
          onChange={handlePhotoChange}
          className="hidden"
          aria-label="Upload foto makanan"
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="rounded-base border-2 border-ink bg-paper px-3 py-2 text-sm font-medium text-ink transition-opacity hover:bg-turmeric/10"
        >
          {photo ? "✓ Foto dipilih" : "📷 Foto"}
        </button>
        {photo && (
          <button
            type="button"
            onClick={() => {
              setPhoto(null)
              if (fileRef.current) fileRef.current.value = ""
            }}
            className="rounded-base border-2 border-danger bg-paper px-3 py-2 text-sm font-medium text-danger"
          >
            Hapus
          </button>
        )}
      </div>
      <div className="flex gap-2">
        <select
          value={slot}
          onChange={(e) => setSlot(e.target.value as Slot)}
          className="flex-1 rounded-base border-2 border-ink bg-paper px-3 py-3 text-base focus:outline-none focus:ring-2 focus:ring-turmeric"
          aria-label="Waktu makan"
        >
          <option value="breakfast">Sarapan</option>
          <option value="lunch">Makan siang</option>
          <option value="dinner">Makan malam</option>
          <option value="snack">Camilan</option>
        </select>
        <button
          type="submit"
          disabled={loading || !food.trim() || !kcal}
          className="rounded-base bg-turmeric px-6 py-3 font-bold text-ink transition-opacity disabled:opacity-50"
        >
          {loading ? "Menyimpan..." : "Simpan"}
        </button>
      </div>
    </form>
  )
}
