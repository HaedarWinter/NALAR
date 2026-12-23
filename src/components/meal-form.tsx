"use client"

import { useState } from "react"

type Slot = "breakfast" | "lunch" | "dinner" | "snack"

interface MealFormProps {
  onSuccess: () => void
}

export function MealForm({ onSuccess }: MealFormProps) {
  const [food, setFood] = useState("")
  const [kcal, setKcal] = useState("")
  const [slot, setSlot] = useState<Slot>("breakfast")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!food.trim() || !kcal) return

    setLoading(true)
    setError(null)

    const clientId = crypto.randomUUID()
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const eatenAt = new Date().toISOString()

    try {
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId,
          eatenAt,
          timezone,
          slot,
          source: "manual",
          items: [
            {
              food: food.trim(),
              kcal: parseInt(kcal, 10),
              proteinG: 0,
              carbsG: 0,
              fatG: 0,
            },
          ],
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error || "Gagal menyimpan")
        return
      }

      setFood("")
      setKcal("")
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
