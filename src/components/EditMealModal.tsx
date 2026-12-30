"use client"

import { useEffect } from "react"
import { Bookmark, Trash2, X } from "lucide-react"
import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { SLOT_KEYS, SLOT_LABELS, type SlotKey } from "@/domain/slots"
import type { MealRecord } from "@/server/repos/meal"

export const PORTION_MULTIPLIERS = [
  { mult: 0.5, label: "½×" },
  { mult: 1, label: "1×" },
  { mult: 1.5, label: "1½×" },
  { mult: 2, label: "2×" },
]

interface EditMealModalProps {
  meal: MealRecord
  editFood: string
  setEditFood: (v: string) => void
  editSlot: SlotKey
  setEditSlot: (v: SlotKey) => void
  editKcal: string
  setEditKcal: (v: string) => void
  editProtein: string
  setEditProtein: (v: string) => void
  editCarbs: string
  setEditCarbs: (v: string) => void
  editFat: string
  setEditFat: (v: string) => void
  editMult: number
  onApplyMultiplier: (mult: number) => void
  onResetBase: () => void
  saving: boolean
  onSave: (e: React.FormEvent) => void
  onSaveFavorite: () => void
  onDelete: () => void
  onClose: () => void
}

export default function EditMealModal({
  editFood,
  setEditFood,
  editSlot,
  setEditSlot,
  editKcal,
  setEditKcal,
  editProtein,
  setEditProtein,
  editCarbs,
  setEditCarbs,
  editFat,
  setEditFat,
  editMult,
  onApplyMultiplier,
  onResetBase,
  saving,
  onSave,
  onSaveFavorite,
  onDelete,
  onClose,
}: EditMealModalProps) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-meal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4"
    >
      <div className="w-full max-w-[440px] rounded-3xl border border-line bg-paper p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-line">
          <h2 id="edit-meal-title" className="type-card-title text-ink">
            Ubah Catatan Makan
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex size-8 items-center justify-center rounded-full bg-mist text-ink hover:bg-amber cursor-pointer"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={onSave} className="space-y-3">
          <Input
            label="Nama makanan"
            value={editFood}
            onChange={(e) => setEditFood(e.target.value)}
            required
          />

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted">Sesuaikan porsi:</span>
            <div className="flex items-center gap-1" role="group" aria-label="Skala porsi edit">
              {PORTION_MULTIPLIERS.map((p) => (
                <button
                  key={p.mult}
                  type="button"
                  onClick={() => onApplyMultiplier(p.mult)}
                  aria-pressed={editMult === p.mult}
                  className={`min-h-[30px] px-2.5 rounded-full text-xs font-bold border cursor-pointer ${
                    editMult === p.mult
                      ? "bg-amber border-amber text-ink"
                      : "bg-mist border-line text-muted hover:text-ink"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Input
              label="Kalori edit, kkal"
              type="number"
              min={0}
              value={editKcal}
              onChange={(e) => {
                onResetBase()
                setEditKcal(e.target.value)
              }}
              required
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="edit-slot-select" className="text-xs sm:text-sm font-semibold text-ink">
                Waktu makan
              </label>
              <select
                id="edit-slot-select"
                value={editSlot}
                onChange={(e) => setEditSlot(e.target.value as SlotKey)}
                className="h-12 w-full bg-mist px-2.5 text-base md:text-sm text-ink border border-line rounded-2xl focus:bg-paper focus:outline-3 focus:outline-violet/20 focus:border-violet"
              >
                {SLOT_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {SLOT_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <Input
              label="Protein, g"
              type="number"
              min={0}
              value={editProtein}
              onChange={(e) => setEditProtein(e.target.value)}
            />
            <Input
              label="Karbo, g"
              type="number"
              min={0}
              value={editCarbs}
              onChange={(e) => setEditCarbs(e.target.value)}
            />
            <Input
              label="Lemak, g"
              type="number"
              min={0}
              value={editFat}
              onChange={(e) => setEditFat(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button type="submit" variant="amber" loading={saving} className="flex-1">
              Simpan perubahan
            </Button>
            <Button type="button" variant="secondary" onClick={onSaveFavorite}>
              <Bookmark className="size-4" aria-hidden="true" />
              <span>Favorit</span>
            </Button>
            <Button type="button" variant="danger" onClick={onDelete} aria-label="Hapus catatan">
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

