"use client"

import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Bookmark, Camera, Plus, Search, Trash2, WifiOff } from "lucide-react"
import { Badge } from "@/components/Badge"
import { Button } from "@/components/Button"
import { InfoTip } from "@/components/InfoTip"
import { Input } from "@/components/Input"
import { AppShell } from "@/components/Nav"
import { createFoodIndex, scaleNutritionByGrams, searchFoods } from "@/domain/food-search"
import { normalizeSlot, SLOT_KEYS, SLOT_LABELS, type SlotKey } from "@/domain/slots"
import { sumMacroTotals } from "@/domain/summary"
import { INDONESIAN_FOOD_CATALOG, type FoodEntry } from "@/lib/food-catalog"
import { formatKcal } from "@/lib/format"
import {
  enqueueOutbox,
  markBootstrapDirty,
  saveCachedBootstrap,
  savePendingDraft,
  type BootstrapSnapshot,
} from "@/lib/offline-db"
import { useOnline } from "@/lib/use-online"

interface CartItem {
  food: string
  portionText: string
  grams: number
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
  quantity: number
}

export function CatatClient({ initialSnapshot }: { initialSnapshot: BootstrapSnapshot }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const fileRef = useRef<HTMLInputElement>(null)

  const initialSlotParam = searchParams.get("slot")
  const initialTabParam = searchParams.get("tab")
  const isOnline = useOnline()
  const [snapshot, setSnapshot] = useState(initialSnapshot)
  const [prevInitialSnapshot, setPrevInitialSnapshot] = useState(initialSnapshot)
  if (initialSnapshot !== prevInitialSnapshot) {
    setPrevInitialSnapshot(initialSnapshot)
    setSnapshot(initialSnapshot)
  }
  const [activeTab, setActiveTab] = useState<"cari" | "foto" | "favorit">(
    initialTabParam === "foto" || initialTabParam === "favorit" ? initialTabParam : "cari"
  )
  const [slot, setSlot] = useState<SlotKey>(
    initialSlotParam ? normalizeSlot(initialSlotParam) : "makan_siang"
  )

  // Local <100ms food search state
  const [query, setQuery] = useState("")
  const [selectedFood, setSelectedFood] = useState<FoodEntry | null>(null)
  const [gramsInput, setGramsInput] = useState("100")

  // Manual builder fallback + cart
  const [manualName, setManualName] = useState("")
  const [manualKcal, setManualKcal] = useState("")
  const [manualP, setManualP] = useState("0")
  const [manualK, setManualK] = useState("0")
  const [manualL, setManualL] = useState("0")
  const [cart, setCart] = useState<CartItem[]>([])
  const [saveAsFav, setSaveAsFav] = useState(false)
  const [favName, setFavName] = useState("")
  const [saving, setSaving] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState("")
  const [toast, setToast] = useState("")

  useEffect(() => {
    void saveCachedBootstrap(initialSnapshot)
  }, [initialSnapshot])

  const foodIndex = useMemo(() => {
    const favItems: FoodEntry[] = snapshot.favorites.flatMap((fav) =>
      fav.items.map((it, i) => ({
        id: `fav-${fav.id}-${i}`,
        name: fav.items.length === 1 ? fav.name : `${fav.name} (${it.food})`,
        portionText: it.portionText,
        grams: it.grams,
        kcal: it.kcal,
        proteinG: it.proteinG,
        carbsG: it.carbsG,
        fatG: it.fatG,
        source: "favorite",
      }))
    )
    return createFoodIndex([...favItems, ...snapshot.recentFoods, ...INDONESIAN_FOOD_CATALOG])
  }, [snapshot.favorites, snapshot.recentFoods])

  const results = useMemo(() => searchFoods(foodIndex, query, 18), [foodIndex, query])

  function addCatalogEntry(entry: FoodEntry, customGrams?: number) {
    const targetGrams = customGrams ?? entry.grams
    const scaled = scaleNutritionByGrams(entry, targetGrams)
    setCart((prev) => [
      ...prev,
      {
        food: entry.name,
        portionText: `${scaled.grams}g`,
        grams: scaled.grams,
        kcal: scaled.kcal,
        proteinG: scaled.proteinG,
        carbsG: scaled.carbsG,
        fatG: scaled.fatG,
        quantity: 1,
      },
    ])
    setSelectedFood(null)
    setError("")
  }

  function addManualEntry() {
    const clean = manualName.trim()
    const kcal = Math.round(Number(manualKcal) || 0)
    if (!clean) {
      setError("Isi nama makanan terlebih dahulu")
      return
    }
    setCart((prev) => [
      ...prev,
      {
        food: clean,
        portionText: "1 porsi",
        grams: 100,
        kcal,
        proteinG: Math.round(Number(manualP) || 0),
        carbsG: Math.round(Number(manualK) || 0),
        fatG: Math.round(Number(manualL) || 0),
        quantity: 1,
      },
    ])
    setManualName("")
    setManualKcal("")
    setManualP("0")
    setManualK("0")
    setManualL("0")
    setError("")
  }

  const cartTotals = useMemo(() => sumMacroTotals(cart), [cart])

  async function saveCartMeal() {
    if (cart.length === 0) {
      setError("Tambahkan minimal satu makanan ke daftar dulu")
      return
    }
    setSaving(true)
    setError("")
    const clientId = crypto.randomUUID()
    const tz = snapshot.profile?.timezone ?? "Asia/Jakarta"
    const eatenAt = new Date().toISOString()

    const payload = {
      clientId,
      eatenAt,
      timezone: tz,
      slot,
      source: "manual" as const,
      items: cart.map((c) => ({
        food: c.food,
        portionText: c.portionText,
        grams: c.grams,
        kcal: c.kcal,
        proteinG: c.proteinG,
        carbsG: c.carbsG,
        fatG: c.fatG,
        confidence: "high" as const,
        quantity: c.quantity,
      })),
    }

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("SERVER_ERR")

      if (saveAsFav && favName.trim()) {
        await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: favName.trim(),
            defaultSlot: slot,
            items: cart,
          }),
        })
      }

      markBootstrapDirty()
      router.push("/")
      router.refresh()
    } catch {
      await enqueueOutbox({
        clientId,
        userId: snapshot.user.id,
        kind: "meal_create",
        payload,
      })
      setToast("Makan disimpan di perangkat (sinkron saat daring)")
      setCart([])
      setSaving(false)
    }
  }

  async function logFavoriteOneTap(fav: BootstrapSnapshot["favorites"][number]) {
    setSaving(true)
    setError("")
    const clientId = crypto.randomUUID()
    const tz = snapshot.profile?.timezone ?? "Asia/Jakarta"
    const payload = {
      clientId,
      eatenAt: new Date().toISOString(),
      timezone: tz,
      slot,
      source: "favorite" as const,
      items: fav.items.map((it) => ({
        ...it,
        confidence: "high" as const,
      })),
    }

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("ERR")
      markBootstrapDirty()
      router.push("/")
      router.refresh()
    } catch {
      await enqueueOutbox({
        clientId,
        userId: snapshot.user.id,
        kind: "meal_create",
        payload,
      })
      setToast(`"${fav.name}" disimpan di HP dan akan dikirim saat online`)
      setSaving(false)
    }
  }

  async function deleteFavoriteItem(favId: string) {
    setSnapshot((prev) => ({
      ...prev,
      favorites: prev.favorites.filter((f) => f.id !== favId),
    }))
    await fetch(`/api/favorites/${encodeURIComponent(favId)}`, { method: "DELETE" })
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    setError("")
    setScanning(true)
    try {
      const { prepareMealPhoto } = await import("@/lib/image-compress")
      const { scanDataUrl, thumbnailDataUrl } = await prepareMealPhoto(file)
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoBase64: scanDataUrl }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Gagal memproses foto makanan")
        setScanning(false)
        return
      }
      savePendingDraft({
        slot,
        assumption: data.draft.assumption,
        model: data.model,
        thumbnail: thumbnailDataUrl,
        items: data.draft.items,
      })
      router.push("/catat/draf")
    } catch {
      setError("Gagal mengompresi atau mengirim foto")
      setScanning(false)
    }
  }

  return (
    <AppShell
      isOnline={isOnline}
      userId={snapshot.user.id}
      userName={snapshot.user.name}
      userEmail={snapshot.user.email}
    >
      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
          <div>
            <h1 className="type-page-title text-ink">Catat Makan</h1>
            <p className="text-sm text-muted mt-1">
              Pilih waktu makan, cari daftar makanan Indonesia, pakai Favorit, atau foto piringmu.
            </p>
          </div>
          <div className="w-full sm:w-56">
            <label htmlFor="catat-slot" className="block text-xs font-bold text-muted mb-1">
              Simpan ke waktu makan
            </label>
            <select
              id="catat-slot"
              value={slot}
              onChange={(e) => setSlot(e.target.value as SlotKey)}
              className="h-12 w-full bg-paper px-3 text-base font-bold text-ink border border-line rounded-2xl focus:outline-3 focus:outline-violet/20 focus:border-violet"
            >
              {SLOT_KEYS.map((k) => (
                <option key={k} value={k}>
                  {SLOT_LABELS[k]}
                </option>
              ))}
            </select>
          </div>
        </header>

        {toast && (
          <div role="status" className="rounded-2xl bg-amber px-4 py-3 text-sm font-bold text-ink">
            {toast}
          </div>
        )}

        {/* 3 Mode Tabs */}
        <div role="tablist" aria-label="Metode catat makan" className="grid grid-cols-3 gap-2.5">
          {[
            { id: "cari" as const, label: "Cari & Manual", icon: Search },
            { id: "foto" as const, label: "Foto Pintar", icon: Camera },
            { id: "favorit" as const, label: `Favorit (${snapshot.favorites.length})`, icon: Bookmark },
          ].map((t) => {
            const Icon = t.icon
            const active = activeTab === t.id
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-3 text-sm font-bold rounded-full border cursor-pointer transition-colors ${
                  active ? "bg-ink text-paper border-ink shadow-xs" : "bg-paper text-ink border-line hover:border-violet"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
          {/* Left Panel: Mode Workspace */}
          <div className="space-y-5">
            {activeTab === "cari" && (
              <>
                <section className="bento-card p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="type-card-title text-ink">Cari Menu Indonesia & Riwayatmu</h2>
                    <span className="text-xs font-semibold text-violet-deep bg-tint-lavender px-2.5 py-1 rounded-full">
                      Cepat · Siap offline
                    </span>
                  </div>

                  <Input
                    label="Cari makanan (contoh: nasi padang, dada ayam, tempe)"
                    placeholder="Ketik nama makanan..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />

                  {selectedFood && (
                    <div className="rounded-2xl border border-violet/30 bg-tint-lavender/45 p-4 space-y-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <div>
                          <p className="font-bold text-ink">{selectedFood.name}</p>
                          <p className="text-xs text-muted">
                            Patokan awal: {selectedFood.portionText} ({selectedFood.grams} g ={" "}
                            {selectedFood.kcal} kkal)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSelectedFood(null)}
                          className="text-xs font-bold text-muted underline cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-ink inline-flex items-center gap-1">
                          <span>Pilih porsi cepat:</span>
                          <InfoTip
                            title="Takaran Tanpa Timbangan"
                            body="Tidak perlu menimbang gram jika sedang di luar. Pilih ½× untuk setengah porsi, 1× porsi normal, 1½× atau 2× untuk porsi besar."
                          />
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { mult: 0.5, label: "½× porsi" },
                            { mult: 1, label: "1× porsi" },
                            { mult: 1.5, label: "1½× porsi" },
                            { mult: 2, label: "2× porsi" },
                          ].map((opt) => {
                            const gVal = Math.max(1, Math.round(selectedFood.grams * opt.mult))
                            const active = Number(gramsInput) === gVal
                            return (
                              <button
                                key={opt.mult}
                                type="button"
                                onClick={() => setGramsInput(String(gVal))}
                                className={`rounded-full px-3 py-1 text-xs font-bold border transition-colors cursor-pointer ${
                                  active
                                    ? "bg-amber border-amber text-ink"
                                    : "bg-paper border-line text-ink hover:border-violet"
                                }`}
                              >
                                {opt.label}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-[1fr_auto] gap-3 items-end">
                        <Input
                          label="Berat porsi, gram"
                          type="number"
                          min={1}
                          max={5000}
                          value={gramsInput}
                          onChange={(e) => setGramsInput(e.target.value)}
                        />
                        <Button
                          variant="amber"
                          onClick={() =>
                            addCatalogEntry(selectedFood, Math.max(1, Number(gramsInput) || 100))
                          }
                        >
                          <Plus className="size-4" aria-hidden="true" />
                          <span>Tambah</span>
                        </Button>
                      </div>
                    </div>
                  )}

                  <ul className="divide-y divide-line border-t border-line max-h-[340px] overflow-y-auto">
                    {results.map((entry) => (
                      <li
                        key={entry.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-ink truncate">{entry.name}</p>
                          <p className="text-xs text-muted tabular-nums">
                            {entry.portionText} · {entry.kcal} kkal · P {entry.proteinG}g · K{" "}
                            {entry.carbsG}g · L {entry.fatG}g
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedFood(entry)
                              setGramsInput(String(entry.grams))
                            }}
                            className="px-3 py-2 text-xs font-bold border border-line rounded-full hover:border-violet cursor-pointer"
                          >
                            Atur gram
                          </button>
                          <button
                            type="button"
                            onClick={() => addCatalogEntry(entry)}
                            aria-label={`Tambah ${entry.name}`}
                            className="inline-flex items-center justify-center size-10 bg-ink text-paper rounded-full hover:bg-ink/90 cursor-pointer"
                          >
                            <Plus className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="bento-card p-5 space-y-4">
                  <h2 className="type-card-title text-ink">Atau isi angka manual sendiri</h2>
                  <div className="space-y-3">
                    <Input
                      label="Nama makanan manual"
                      value={manualName}
                      onChange={(e) => setManualName(e.target.value)}
                      placeholder="Contoh: Smoothie buatan sendiri"
                    />
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <Input
                        label="Kalori, kkal"
                        type="number"
                        min={0}
                        value={manualKcal}
                        onChange={(e) => setManualKcal(e.target.value)}
                      />
                      <Input
                        label="Protein, g"
                        type="number"
                        min={0}
                        value={manualP}
                        onChange={(e) => setManualP(e.target.value)}
                      />
                      <Input
                        label="Karbo, g"
                        type="number"
                        min={0}
                        value={manualK}
                        onChange={(e) => setManualK(e.target.value)}
                      />
                      <Input
                        label="Lemak, g"
                        type="number"
                        min={0}
                        value={manualL}
                        onChange={(e) => setManualL(e.target.value)}
                      />
                    </div>
                    <Button variant="secondary" onClick={addManualEntry} className="w-full sm:w-auto">
                      Tambahkan ke daftar
                    </Button>
                  </div>
                </section>
              </>
            )}

            {activeTab === "foto" && (
              <section className="bento-card p-6 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-line">
                  <h2 className="type-card-title text-ink">Foto Makanan Pintar</h2>
                  <span className="text-xs font-bold text-violet-deep bg-tint-lavender px-2.5 py-1 rounded-full tabular-nums">
                    Kuota hari ini: {snapshot.scansUsedToday}/{snapshot.scanLimit}
                  </span>
                </div>

                {!isOnline ? (
                  <div className="rounded-2xl bg-tint-amber border border-amber/40 p-4 text-sm font-bold text-ink flex items-center gap-2">
                    <WifiOff className="size-4 shrink-0" aria-hidden="true" />
                    <span>Kamu sedang offline. Foto makanan pintar hanya aktif saat terhubung internet.</span>
                  </div>
                ) : !snapshot.aiStatus.hasKey ? (
                  <div className="rounded-2xl bg-tint-lavender/50 border border-violet/20 p-4 space-y-3">
                    <p className="text-sm font-medium text-ink">
                      Kamu belum memasukkan kunci Google Gemini milikmu sendiri.
                    </p>
                    <Link
                      href="/saya"
                      className="inline-flex items-center justify-center min-h-[44px] px-5 bg-violet text-paper text-sm font-bold rounded-full"
                    >
                      Atur di halaman Saya
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-muted">
                      Fotomu diperkecil terlebih dahulu di HP agar hemat kuota sebelum diperkirakan oleh Google Gemini. Foto asli tidak disimpan, dan hasilnya muncul sebagai draf untuk kamu cek dulu.
                    </p>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <Button
                      variant="violet"
                      loading={scanning}
                      onClick={() => fileRef.current?.click()}
                      className="w-full"
                    >
                      <Camera className="size-4" aria-hidden="true" />
                      <span>{scanning ? "Sedang membaca foto..." : "Pilih atau Ambil Foto Makanan"}</span>
                    </Button>
                  </div>
                )}
              </section>
            )}

            {activeTab === "favorit" && (
              <section className="bento-card p-5 space-y-4">
                <h2 className="type-card-title text-ink pb-3 border-b border-line">
                  Favorit 1-Ketuk
                </h2>
                {snapshot.favorites.length === 0 ? (
                  <p className="text-sm text-muted py-4">
                    Belum ada menu favorit. Centang &ldquo;Simpan sebagai favorit&rdquo; saat menyusun daftar makan.
                  </p>
                ) : (
                  <ul className="divide-y divide-line">
                    {snapshot.favorites.map((fav) => (
                      <li key={fav.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-base font-bold text-ink truncate">{fav.name}</p>
                          <p className="text-xs text-muted tabular-nums">
                            {formatKcal(fav.totalKcal)} kkal · {fav.items.length} komponen
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="amber"
                            loading={saving}
                            onClick={() => void logFavoriteOneTap(fav)}
                          >
                            Catat sekarang
                          </Button>
                          <button
                            type="button"
                            aria-label={`Hapus favorit ${fav.name}`}
                            onClick={() => void deleteFavoriteItem(fav.id)}
                            className="p-2 text-muted hover:text-danger cursor-pointer"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>

          {/* Right Panel: Meal Summary Cart */}
          <aside className="bento-card p-5 space-y-4 lg:sticky lg:top-24">
            <div className="flex items-baseline justify-between pb-3 border-b border-line">
              <h2 className="type-card-title text-ink">Daftar {SLOT_LABELS[slot]}</h2>
              <span className="text-base sm:text-lg font-extrabold text-ink tabular-nums">
                {formatKcal(cartTotals.kcal)} kkal
              </span>
            </div>

            {cart.length === 0 ? (
              <p className="text-sm text-muted py-6">
                Daftar makan masih kosong. Pilih makanan dari pencarian atau isi angka manual.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {cart.map((item, idx) => (
                  <li key={`${item.food}-${idx}`} className="py-2.5 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-ink">{item.food}</p>
                      <div className="flex flex-wrap gap-1.5 mt-1 text-xs">
                        <span className="text-muted tabular-nums">{item.portionText}</span>
                        <Badge variant="protein">P {item.proteinG}g</Badge>
                        <Badge variant="carbs">K {item.carbsG}g</Badge>
                        <Badge variant="fat">L {item.fatG}g</Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-ink tabular-nums">{item.kcal}</span>
                      <button
                        type="button"
                        onClick={() => setCart((c) => c.filter((_, i) => i !== idx))}
                        aria-label={`Hapus ${item.food}`}
                        className="text-muted hover:text-danger p-1 cursor-pointer"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-2 border-t border-line space-y-3">
              <label className="flex items-center gap-2 text-sm font-medium text-ink cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveAsFav}
                  onChange={(e) => setSaveAsFav(e.target.checked)}
                  className="size-4 accent-ink"
                />
                <span>Simpan juga sebagai Favorit 1-ketuk</span>
              </label>
              {saveAsFav && (
                <Input
                  label="Nama menu favorit"
                  placeholder="Contoh: Sarapan oatmeal Whey"
                  value={favName}
                  onChange={(e) => setFavName(e.target.value)}
                />
              )}

              {error && (
                <p role="alert" className="text-sm font-bold text-danger">
                  {error}
                </p>
              )}

              <Button
                variant="leaf"
                loading={saving}
                onClick={() => void saveCartMeal()}
                className="w-full"
              >
                Simpan makan
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  )
}
