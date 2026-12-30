"use client"

import Link from "next/link"
import { useMemo, useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { AlertTriangle, Trash2 } from "lucide-react"
import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { AppShell } from "@/components/Nav"
import { SLOT_KEYS, SLOT_LABELS, type SlotKey, normalizeSlot } from "@/domain/slots"
import { sumMacroTotals } from "@/domain/summary"
import { formatKcal } from "@/lib/format"
import {
  enqueueOutbox,
  markBootstrapDirty,
  savePendingDraft,
  type BootstrapSnapshot,
  type StoredScanDraft,
} from "@/lib/offline-db"

const noopSubscribe = () => () => {}
function useClientMounted() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )
}

export function DraftClient({ initialSnapshot }: { initialSnapshot: BootstrapSnapshot }) {
  const router = useRouter()
  const mounted = useClientMounted()
  const [editedDraft, setEditedDraft] = useState<StoredScanDraft | null>(null)
  const [slotOverride, setSlotOverride] = useState<SlotKey | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const storedDraft = useMemo<StoredScanDraft | null>(() => {
    if (!mounted) return null
    const raw = window.sessionStorage.getItem("nalar-pending-draft")
    if (!raw) return null
    try {
      return JSON.parse(raw) as StoredScanDraft
    } catch {
      return null
    }
  }, [mounted])

  const draft = editedDraft ?? storedDraft
  const slot = slotOverride ?? (draft ? normalizeSlot(draft.slot) : "makan_siang")

  const totals = useMemo(() => sumMacroTotals(draft?.items ?? []), [draft])

  function updateItem(index: number, patch: Partial<StoredScanDraft["items"][number]>) {
    if (!draft) return
    const nextItems = draft.items.map((item, i) => (i === index ? { ...item, ...patch } : item))
    const nextDraft = { ...draft, items: nextItems }
    setEditedDraft(nextDraft)
    savePendingDraft(nextDraft)
  }

  function removeItem(index: number) {
    if (!draft) return
    const nextItems = draft.items.filter((_, i) => i !== index)
    const nextDraft = { ...draft, items: nextItems }
    setEditedDraft(nextDraft)
    savePendingDraft(nextDraft)
  }

  function discardDraft() {
    savePendingDraft(null)
    router.push("/catat")
  }

  async function confirmSave() {
    if (!draft || draft.items.length === 0) {
      setError("Minimal satu item makanan harus ada sebelum disimpan")
      return
    }
    setSaving(true)
    setError("")

    const clientId = crypto.randomUUID()
    const payload = {
      clientId,
      eatenAt: new Date().toISOString(),
      timezone: initialSnapshot.profile?.timezone ?? "Asia/Jakarta",
      slot,
      source: "scan" as const,
      thumbnail: draft.thumbnail,
      aiRaw: { assumption: draft.assumption, model: draft.model },
      items: draft.items.map((it) => ({
        food: it.name,
        portionText: it.portionText,
        grams: it.grams,
        kcal: Math.round(it.kcal),
        proteinG: Math.round(it.proteinG),
        carbsG: Math.round(it.carbsG),
        fatG: Math.round(it.fatG),
        confidence: it.confidence,
        quantity: 1,
      })),
    }

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Gagal menyimpan draf makanan")
        setSaving(false)
        return
      }
      savePendingDraft(null)
      markBootstrapDirty()
      router.push("/")
      router.refresh()
    } catch {
      await enqueueOutbox({
        clientId,
        userId: initialSnapshot.user.id,
        kind: "meal_create",
        payload,
      })
      savePendingDraft(null)
      router.push("/")
    }
  }

  return (
    <AppShell
      userId={initialSnapshot.user.id}
      userName={initialSnapshot.user.name}
      userEmail={initialSnapshot.user.email}
    >
      <div className="mx-auto max-w-[720px] space-y-6">
        <header className="pb-4 border-b border-line flex items-center justify-between gap-3">
          <div>
            <h1 className="type-page-title text-ink">Tinjau Hasil Foto</h1>
            <p className="text-sm text-muted mt-1">
              Makanan belum disimpan ke catatanmu. Cek kembali nama dan porsinya sebelum menyimpan.
            </p>
          </div>
          <Link href="/catat" className="text-sm font-bold text-violet-deep hover:underline">
            Kembali
          </Link>
        </header>

        {!draft ? (
          <div className="bento-card p-6 space-y-4">
            <p className="text-base font-medium text-ink">
              Belum ada foto makanan yang perlu ditinjau saat ini.
            </p>
            <Link
              href="/catat"
              className="inline-flex items-center justify-center min-h-[46px] px-6 bg-leaf text-paper font-bold rounded-full"
            >
              Kembali ke Catat Makan
            </Link>
          </div>
        ) : (
          <div className="bento-card p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row items-start gap-4 pb-4 border-b border-line">
              {draft.thumbnail && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={draft.thumbnail}
                  alt="Foto piring makanan yang dipindai"
                  width={96}
                  height={96}
                  className="size-24 rounded-2xl object-cover border border-line shrink-0"
                />
              )}
              <div className="space-y-1.5 flex-1">
                <p className="text-xs font-semibold text-violet-deep">
                  Perkiraan otomatis
                </p>
                <p className="text-sm font-medium text-ink">{draft.assumption}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-base font-extrabold text-ink tabular-nums">
                    Total: {formatKcal(totals.kcal)} kkal
                  </span>
                  <Badge variant="protein">P {totals.proteinG}g</Badge>
                  <Badge variant="carbs">K {totals.carbsG}g</Badge>
                  <Badge variant="fat">L {totals.fatG}g</Badge>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="draft-slot" className="text-sm font-semibold text-ink">
                Waktu makan
              </label>
              <select
                id="draft-slot"
                value={slot}
                onChange={(e) => setSlotOverride(e.target.value as SlotKey)}
                className="h-12 w-full bg-mist px-3 text-base font-bold text-ink border border-line rounded-2xl focus:bg-paper focus:outline-3 focus:outline-violet/20 focus:border-violet"
              >
                {SLOT_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {SLOT_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              {draft.items.map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-line bg-mist/60 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-muted tabular-nums">#{idx + 1}</span>
                      {item.confidence === "low" && (
                        <Badge variant="warning">
                          <AlertTriangle className="size-3 mr-1" aria-hidden="true" />
                          Cek porsinya
                        </Badge>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      aria-label={`Hapus ${item.name}`}
                      className="text-muted hover:text-danger p-1 cursor-pointer"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-muted">Nama makanan</label>
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => updateItem(idx, { name: e.target.value })}
                        className="mt-1 h-11 w-full bg-paper px-3 text-base text-ink border border-line rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted">Porsi</label>
                      <input
                        type="text"
                        value={item.portionText}
                        onChange={(e) => updateItem(idx, { portionText: e.target.value })}
                        className="mt-1 h-11 w-full bg-paper px-3 text-base text-ink border border-line rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    <div>
                      <label className="text-xs font-semibold text-muted">kkal</label>
                      <input
                        type="number"
                        min={0}
                        value={item.kcal}
                        onChange={(e) => updateItem(idx, { kcal: Number(e.target.value) || 0 })}
                        className="mt-1 h-11 w-full bg-paper px-2 text-base font-bold text-ink border border-line rounded-xl tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted">P (g)</label>
                      <input
                        type="number"
                        min={0}
                        value={item.proteinG}
                        onChange={(e) => updateItem(idx, { proteinG: Number(e.target.value) || 0 })}
                        className="mt-1 h-11 w-full bg-paper px-2 text-base text-ink border border-line rounded-xl tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted">K (g)</label>
                      <input
                        type="number"
                        min={0}
                        value={item.carbsG}
                        onChange={(e) => updateItem(idx, { carbsG: Number(e.target.value) || 0 })}
                        className="mt-1 h-11 w-full bg-paper px-2 text-base text-ink border border-line rounded-xl tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-muted">L (g)</label>
                      <input
                        type="number"
                        min={0}
                        value={item.fatG}
                        onChange={(e) => updateItem(idx, { fatG: Number(e.target.value) || 0 })}
                        className="mt-1 h-11 w-full bg-paper px-2 text-base text-ink border border-line rounded-xl tabular-nums"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <p role="alert" className="text-sm font-bold text-danger">
                {error}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-line">
              <Button variant="secondary" onClick={discardDraft} className="sm:w-40">
                Buang Draf
              </Button>
              <Button
                variant="leaf"
                loading={saving}
                onClick={() => void confirmSave()}
                className="flex-1"
              >
                Simpan makan
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
