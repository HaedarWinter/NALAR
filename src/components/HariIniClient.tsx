"use client"

import dynamic from "next/dynamic"
import Link from "next/link"
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowUpRight,
  Bookmark,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  Flame,
  Pencil,
  Plus,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
  Trash2,
  WifiOff,
  X,
} from "lucide-react"
import { Badge } from "@/components/Badge"
import {
  CircularMacroRing,
  formatWeightDelta,
  SemiGaugeArc,
  SparkWaveSvg,
} from "@/components/BentoMetrics"
import { Button } from "@/components/Button"
import { PORTION_MULTIPLIERS } from "@/components/EditMealModal"
import { InfoTip } from "@/components/InfoTip"
import { Input } from "@/components/Input"
import { AppShell } from "@/components/Nav"
import { createFoodIndex, searchFoods } from "@/domain/food-search"
import {
  DEFAULT_SLOT_SPLIT,
  SLOT_KEYS,
  SLOT_LABELS,
  type SlotKey,
  type SlotSplit,
} from "@/domain/slots"
import { splitSlots, sumMacroTotals, summarize } from "@/domain/summary"
import { getGoalMode, GOAL_PRESETS } from "@/domain/target"
import { INDONESIAN_FOOD_CATALOG, type FoodEntry } from "@/lib/food-catalog"
import { clampRatioPct, formatKcal, formatKg, formatShortDate, shortWeekday } from "@/lib/format"
import {
  consumeBootstrapDirty,
  enqueueOutbox,
  listOutbox,
  loadCachedBootstrap,
  saveCachedBootstrap,
  savePendingDraft,
  type BootstrapSnapshot,
} from "@/lib/offline-db"
import { syncBootstrap } from "@/lib/sync-client"
import { useOnline } from "@/lib/use-online"
import type { MealRecord } from "@/server/repos/meal"

const EditMealModal = dynamic(() => import("@/components/EditMealModal"), {
  ssr: false,
})

interface HariIniClientProps {
  initialSnapshot: BootstrapSnapshot
  initialDate?: string
}

const SLOT_DEFAULT_TIMES: Record<SlotKey, string> = {
  sarapan: "07:00",
  camilan_pagi: "10:00",
  makan_siang: "12:30",
  camilan_sore: "16:00",
  makan_malam: "19:30",
}

const SLOT_BADGE_VARIANT: Record<
  SlotKey,
  "soft-amber" | "soft-coral" | "soft-lime" | "soft-sky" | "soft-lavender"
> = {
  sarapan: "soft-amber",
  camilan_pagi: "soft-coral",
  makan_siang: "soft-lime",
  camilan_sore: "soft-sky",
  makan_malam: "soft-lavender",
}

export function HariIniClient({ initialSnapshot, initialDate }: HariIniClientProps) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const isOnline = useOnline()

  const validInitialDate =
    initialDate && initialSnapshot.history30d.days.some((d) => d.date === initialDate)
      ? initialDate
      : initialSnapshot.today

  const [snapshot, setSnapshot] = useState<BootstrapSnapshot>(initialSnapshot)
  const [prevInitialSnapshot, setPrevInitialSnapshot] =
    useState<BootstrapSnapshot>(initialSnapshot)
  if (initialSnapshot !== prevInitialSnapshot) {
    setPrevInitialSnapshot(initialSnapshot)
    setSnapshot(initialSnapshot)
  }

  const [selectedDate, setSelectedDate] = useState<string>(validInitialDate)
  const [prevInitialDate, setPrevInitialDate] = useState<string>(validInitialDate)
  if (validInitialDate !== prevInitialDate) {
    setPrevInitialDate(validInitialDate)
    setSelectedDate(validInitialDate)
  }

  const [pendingSync, setPendingSync] = useState(0)
  const [toast, setToast] = useState("")
  const [lastDeleted, setLastDeleted] = useState<{
    meal: MealRecord
    timerId: number
  } | null>(null)

  const checklistStorageKey = `nalar-checklist-dismissed:${initialSnapshot.user.id}`
  const checklistDismissed = useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener("nalar-checklist", onStoreChange)
      window.addEventListener("storage", onStoreChange)
      return () => {
        window.removeEventListener("nalar-checklist", onStoreChange)
        window.removeEventListener("storage", onStoreChange)
      }
    },
    () => {
      try {
        return window.localStorage.getItem(checklistStorageKey) === "1"
      } catch {
        return false
      }
    },
    () => true
  )

  // Global search bar (<100ms offline)
  const [topSearch, setTopSearch] = useState("")
  const [showTopHits, setShowTopHits] = useState(false)

  // Right card mode: Quick Form vs 1-Tap Favorites
  const [rightTab, setRightTab] = useState<"cepat" | "favorit">("cepat")

  // Quick add form state
  const [foodQuery, setFoodQuery] = useState("")
  const [kcalInput, setKcalInput] = useState("")
  const [proteinInput, setProteinInput] = useState("0")
  const [carbsInput, setCarbsInput] = useState("0")
  const [fatInput, setFatInput] = useState("0")
  const [portionMult, setPortionMult] = useState(1)
  const [baseMacros, setBaseMacros] = useState<{
    kcal: number
    proteinG: number
    carbsG: number
    fatG: number
  } | null>(null)
  const [showMacroInputs, setShowMacroInputs] = useState(false)
  const [slotInput, setSlotInput] = useState<SlotKey>("sarapan")
  const [saving, setSaving] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [formError, setFormError] = useState("")
  const [showSuggestions, setShowSuggestions] = useState(false)

  // Edit meal modal state
  const [editingMeal, setEditingMeal] = useState<MealRecord | null>(null)
  const [editFood, setEditFood] = useState("")
  const [editSlot, setEditSlot] = useState<SlotKey>("sarapan")
  const [editKcal, setEditKcal] = useState("0")
  const [editProtein, setEditProtein] = useState("0")
  const [editCarbs, setEditCarbs] = useState("0")
  const [editFat, setEditFat] = useState("0")
  const [editMult, setEditMult] = useState(1)
  const [editBase, setEditBase] = useState<{
    kcal: number
    proteinG: number
    carbsG: number
    fatG: number
  } | null>(null)
  const [editSaving, setEditSaving] = useState(false)

  useEffect(() => {
    void saveCachedBootstrap(initialSnapshot)
    let cancelled = false

    const refresh = async () => {
      const { snapshot: synced, pendingCount } = await syncBootstrap(initialSnapshot.user.id)
      if (cancelled) return
      setPendingSync(pendingCount)
      if (synced) setSnapshot(synced)
    }

    if (!navigator.onLine) {
      void Promise.all([
        loadCachedBootstrap(initialSnapshot.user.id),
        listOutbox(initialSnapshot.user.id),
      ]).then(([cached, pending]) => {
        if (cancelled) return
        setPendingSync(pending.length)
        if (cached) setSnapshot(cached)
      })
    } else {
      const dirty = consumeBootstrapDirty()
      void listOutbox(initialSnapshot.user.id).then((pending) => {
        if (cancelled) return
        setPendingSync(pending.length)
        if (dirty || pending.length > 0) {
          void refresh()
        }
      })
    }

    const onOnline = () => void refresh()
    const onDemoReset = () => {
      setToast("")
      setLastDeleted(null)
      void refresh()
    }
    window.addEventListener("online", onOnline)
    window.addEventListener("nalar-demo-reset", onDemoReset)
    return () => {
      cancelled = true
      window.removeEventListener("online", onOnline)
      window.removeEventListener("nalar-demo-reset", onDemoReset)
    }
  }, [initialSnapshot])

  const foodIndex = useMemo(() => {
    const favEntries: FoodEntry[] = snapshot.favorites.flatMap((f) =>
      f.items.map((item, idx) => ({
        id: `fav-${f.id}-${idx}`,
        name: f.items.length === 1 ? f.name : `${f.name}: ${item.food}`,
        portionText: item.portionText,
        grams: item.grams,
        kcal: item.kcal,
        proteinG: item.proteinG,
        carbsG: item.carbsG,
        fatG: item.fatG,
        source: "favorite",
      }))
    )
    return createFoodIndex([...favEntries, ...snapshot.recentFoods, ...INDONESIAN_FOOD_CATALOG])
  }, [snapshot.favorites, snapshot.recentFoods])

  const topSearchHits = useMemo(() => {
    if (!topSearch.trim()) return []
    return searchFoods(foodIndex, topSearch, 6)
  }, [foodIndex, topSearch])

  const quickHits = useMemo(() => {
    if (!foodQuery.trim()) return []
    return searchFoods(foodIndex, foodQuery, 5)
  }, [foodIndex, foodQuery])

  const target = useMemo(
    () =>
      snapshot.target ?? {
        id: "fallback",
        effectiveDate: snapshot.today,
        kcal: 2500,
        proteinG: 120,
        carbsG: 320,
        fatG: 75,
        source: "profile",
        reason: null,
      },
    [snapshot.target, snapshot.today]
  )

  const todayStats = useMemo(
    () => sumMacroTotals(snapshot.todayMeals.meals.flatMap((m) => m.items)),
    [snapshot.todayMeals.meals]
  )

  const allDays30d = useMemo(() => {
    return snapshot.history30d.days.map((d) => {
      if (d.date !== snapshot.today) return d
      const hasEntries = snapshot.todayMeals.meals.length > 0
      return {
        ...d,
        hasEntries,
        totalKcal: hasEntries ? todayStats.kcal : null,
        proteinG: todayStats.proteinG,
        carbsG: todayStats.carbsG,
        fatG: todayStats.fatG,
        mealCount: snapshot.todayMeals.meals.length,
      }
    })
  }, [snapshot.history30d.days, snapshot.today, snapshot.todayMeals.meals.length, todayStats])

  const weekDays = useMemo(() => allDays30d.slice(-7), [allDays30d])

  const scheduleWeekDays = useMemo(() => {
    if (allDays30d.length <= 7) return allDays30d
    const idx = allDays30d.findIndex((d) => d.date === selectedDate)
    if (idx === -1) return allDays30d.slice(-7)
    const start = Math.max(0, Math.min(allDays30d.length - 7, idx - 3))
    return allDays30d.slice(start, start + 7)
  }, [allDays30d, selectedDate])

  const selectedIndex30d = useMemo(
    () => allDays30d.findIndex((d) => d.date === selectedDate),
    [allDays30d, selectedDate]
  )

  const yesterdayDate = useMemo(() => {
    const todayIdx = allDays30d.findIndex((d) => d.date === snapshot.today)
    return todayIdx > 0 ? allDays30d[todayIdx - 1].date : null
  }, [allDays30d, snapshot.today])

  const yesterdayBySlot = useMemo(() => {
    const grouped: Record<SlotKey, MealRecord[]> = {
      sarapan: [],
      camilan_pagi: [],
      makan_siang: [],
      camilan_sore: [],
      makan_malam: [],
    }
    if (!yesterdayDate) return grouped
    for (const m of snapshot.history30d.mealsInRange) {
      if (m.localDate === yesterdayDate) {
        grouped[m.slot]?.push(m)
      }
    }
    return grouped
  }, [snapshot.history30d.mealsInRange, yesterdayDate])

  const activeMeals = useMemo(() => {
    if (selectedDate === snapshot.today) {
      return snapshot.todayMeals.meals
    }
    return snapshot.history30d.mealsInRange.filter((m) => m.localDate === selectedDate)
  }, [selectedDate, snapshot.today, snapshot.todayMeals.meals, snapshot.history30d.mealsInRange])

  const slotSplit: SlotSplit = snapshot.profile?.slotSplit ?? DEFAULT_SLOT_SPLIT
  const slotTargets = useMemo(() => splitSlots(target.kcal, slotSplit), [target.kcal, slotSplit])

  const allItems = useMemo(
    () =>
      activeMeals.flatMap((m) =>
        m.items.map((item) => ({
          food: item.food,
          kcal: item.kcal,
          proteinG: item.proteinG,
          carbsG: item.carbsG,
          fatG: item.fatG,
          quantity: item.quantity,
        }))
      ),
    [activeMeals]
  )

  const summary = useMemo(() => summarize(allItems, target), [allItems, target])

  const mealsBySlot = useMemo(() => {
    const grouped: Record<SlotKey, MealRecord[]> = {
      sarapan: [],
      camilan_pagi: [],
      makan_siang: [],
      camilan_sore: [],
      makan_malam: [],
    }
    for (const m of activeMeals) {
      grouped[m.slot]?.push(m)
    }
    return grouped
  }, [activeMeals])

  const stats7d = useMemo(() => {
    const logged = weekDays.filter((d) => d.hasEntries && d.totalKcal !== null)
    const sum = logged.reduce((acc, d) => acc + (d.totalKcal ?? 0), 0)
    return {
      loggedDays: logged.length,
      avgKcal: logged.length > 0 ? Math.round(sum / logged.length) : null,
      series: weekDays.map((d) => (d.hasEntries && d.totalKcal ? d.totalKcal : 0)),
    }
  }, [weekDays])

  const goalMode = getGoalMode(snapshot.profile?.surplusKcal ?? 300)

  const latestWeightKg =
    snapshot.weighInSummary.weighIns[0]?.weightKg ?? snapshot.profile?.startWeightKg ?? 55

  const weightGaugeRatio = useMemo(() => {
    const start = snapshot.profile?.startWeightKg ?? latestWeightKg
    if (goalMode === "lose") {
      const loss = Math.max(0, start - latestWeightKg)
      return Math.min(1, 0.35 + loss / 4)
    }
    if (goalMode === "maintain") {
      return 0.55
    }
    const delta = Math.max(0, latestWeightKg - start)
    return Math.min(1, 0.35 + delta / 4)
  }, [goalMode, latestWeightKg, snapshot.profile?.startWeightKg])

  function applyFoodHit(hit: FoodEntry) {
    setFoodQuery(hit.name)
    setBaseMacros({
      kcal: hit.kcal,
      proteinG: hit.proteinG,
      carbsG: hit.carbsG,
      fatG: hit.fatG,
    })
    setPortionMult(1)
    setKcalInput(String(hit.kcal))
    setProteinInput(String(hit.proteinG))
    setCarbsInput(String(hit.carbsG))
    setFatInput(String(hit.fatG))
    setRightTab("cepat")
    setShowSuggestions(false)
    setTopSearch("")
    setShowTopHits(false)
  }

  function applyPortionMultiplier(mult: number) {
    const base = baseMacros ?? {
      kcal: Math.round((Number(kcalInput) || 0) / (portionMult || 1)),
      proteinG: Math.round((Number(proteinInput) || 0) / (portionMult || 1)),
      carbsG: Math.round((Number(carbsInput) || 0) / (portionMult || 1)),
      fatG: Math.round((Number(fatInput) || 0) / (portionMult || 1)),
    }
    if (!baseMacros && (Number(kcalInput) > 0 || Number(proteinInput) > 0)) {
      setBaseMacros(base)
    }
    setPortionMult(mult)
    setKcalInput(String(Math.round(base.kcal * mult)))
    setProteinInput(String(Math.round(base.proteinG * mult)))
    setCarbsInput(String(Math.round(base.carbsG * mult)))
    setFatInput(String(Math.round(base.fatG * mult)))
  }

  async function handleQuickSave(e: React.FormEvent) {
    e.preventDefault()
    setFormError("")
    const cleanName = foodQuery.trim()
    const kcal = Math.round(Number(kcalInput) || 0)
    if (!cleanName || kcal < 0) {
      setFormError("Isi nama makanan dan kalori yang valid")
      return
    }

    const proteinG = Math.round(Number(proteinInput) || 0)
    const carbsG = Math.round(Number(carbsInput) || 0)
    const fatG = Math.round(Number(fatInput) || 0)
    const portionLabel =
      PORTION_MULTIPLIERS.find((p) => p.mult === portionMult)?.label.replace("×", " porsi") ??
      "1 porsi"
    const clientId = crypto.randomUUID()
    const tz = snapshot.profile?.timezone ?? "Asia/Jakarta"
    const eatenAtIso = new Date().toISOString()

    setSaving(true)
    setFoodQuery("")
    setKcalInput("")
    setProteinInput("0")
    setCarbsInput("0")
    setFatInput("0")
    setPortionMult(1)
    setBaseMacros(null)
    setSelectedDate(snapshot.today)

    const optimisticMeal: MealRecord = {
      id: clientId,
      clientId,
      slot: slotInput,
      source: "manual",
      localDate: snapshot.today,
      eatenAt: eatenAtIso,
      thumbnail: null,
      items: [
        {
          id: `${clientId}-item`,
          food: cleanName,
          portionText: portionLabel,
          grams: Math.round(100 * portionMult),
          kcal,
          proteinG,
          carbsG,
          fatG,
          confidence: "high",
          quantity: 1,
        },
      ],
    }

    const nextSnapshot: BootstrapSnapshot = {
      ...snapshot,
      todayMeals: {
        ...snapshot.todayMeals,
        meals: [...snapshot.todayMeals.meals, optimisticMeal],
      },
    }
    setSnapshot(nextSnapshot)
    void saveCachedBootstrap(nextSnapshot)

    const payload = {
      clientId,
      eatenAt: eatenAtIso,
      timezone: tz,
      slot: slotInput,
      source: "manual" as const,
      items: [
        {
          food: cleanName,
          portionText: portionLabel,
          grams: Math.round(100 * portionMult),
          kcal,
          proteinG,
          carbsG,
          fatG,
          confidence: "high" as const,
          quantity: 1,
        },
      ],
    }

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("SERVER_ERR")
      const savedData = (await res.json()) as { mealId: string }
      if (savedData.mealId) {
        setSnapshot((prev) => {
          const updated: BootstrapSnapshot = {
            ...prev,
            todayMeals: {
              ...prev.todayMeals,
              meals: prev.todayMeals.meals.map((m) =>
                m.clientId === clientId ? { ...m, id: savedData.mealId } : m
              ),
            },
          }
          void saveCachedBootstrap(updated)
          return updated
        })
      }
      setToast("Makan tersimpan")
    } catch {
      await enqueueOutbox({
        clientId,
        userId: snapshot.user.id,
        kind: "meal_create",
        payload,
      })
      setPendingSync((c) => c + 1)
      setToast("Disimpan di HP. Akan terkirim saat online.")
    } finally {
      setSaving(false)
    }
  }

  async function quickLogFavorite(fav: BootstrapSnapshot["favorites"][number]) {
    const clientId = crypto.randomUUID()
    const tz = snapshot.profile?.timezone ?? "Asia/Jakarta"
    const eatenAtIso = new Date().toISOString()
    const targetSlot = (fav.defaultSlot as SlotKey) || slotInput

    const optimisticMeal: MealRecord = {
      id: clientId,
      clientId,
      slot: targetSlot,
      source: "favorite",
      localDate: snapshot.today,
      eatenAt: eatenAtIso,
      thumbnail: null,
      items: fav.items.map((it, idx) => ({
        id: `${clientId}-${idx}`,
        food: it.food,
        portionText: it.portionText,
        grams: it.grams,
        kcal: it.kcal,
        proteinG: it.proteinG,
        carbsG: it.carbsG,
        fatG: it.fatG,
        confidence: "high",
        quantity: it.quantity || 1,
      })),
    }

    setSnapshot((prev) => {
      const updated = {
        ...prev,
        todayMeals: {
          ...prev.todayMeals,
          meals: [...prev.todayMeals.meals, optimisticMeal],
        },
      }
      void saveCachedBootstrap(updated)
      return updated
    })

    const payload = {
      clientId,
      eatenAt: eatenAtIso,
      timezone: tz,
      slot: targetSlot,
      source: "favorite" as const,
      items: fav.items.map((it) => ({
        ...it,
        confidence: "high" as const,
      })),
    }

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      setToast(`${fav.name} tersimpan`)
    } catch {
      await enqueueOutbox({
        clientId,
        userId: snapshot.user.id,
        kind: "meal_create",
        payload,
      })
      setPendingSync((c) => c + 1)
      setToast(`${fav.name} disimpan di HP`)
    }
  }

  async function handleCopySlotYesterday(slotKey: SlotKey) {
    const yesterdayMeals = yesterdayBySlot[slotKey]
    if (!yesterdayMeals.length) return

    const items = yesterdayMeals.flatMap((m) =>
      m.items.map((it) => ({
        food: it.food,
        portionText: it.portionText,
        grams: it.grams,
        kcal: it.kcal,
        proteinG: it.proteinG,
        carbsG: it.carbsG,
        fatG: it.fatG,
        confidence: "high" as const,
        quantity: it.quantity || 1,
      }))
    )

    const clientId = crypto.randomUUID()
    const tz = snapshot.profile?.timezone ?? "Asia/Jakarta"
    const eatenAtIso = new Date().toISOString()

    const optimisticMeal: MealRecord = {
      id: clientId,
      clientId,
      slot: slotKey,
      source: "manual",
      localDate: snapshot.today,
      eatenAt: eatenAtIso,
      thumbnail: null,
      items: items.map((it, idx) => ({ ...it, id: `${clientId}-${idx}` })),
    }

    setSelectedDate(snapshot.today)
    setSnapshot((prev) => {
      const updated: BootstrapSnapshot = {
        ...prev,
        todayMeals: {
          ...prev.todayMeals,
          meals: [...prev.todayMeals.meals, optimisticMeal],
        },
      }
      void saveCachedBootstrap(updated)
      return updated
    })

    const payload = {
      clientId,
      eatenAt: eatenAtIso,
      timezone: tz,
      slot: slotKey,
      source: "manual" as const,
      items,
    }

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const saved = (await res.json()) as { mealId?: string }
      if (saved.mealId) {
        setSnapshot((prev) => {
          const updated: BootstrapSnapshot = {
            ...prev,
            todayMeals: {
              ...prev.todayMeals,
              meals: prev.todayMeals.meals.map((m) =>
                m.clientId === clientId ? { ...m, id: saved.mealId! } : m
              ),
            },
          }
          void saveCachedBootstrap(updated)
          return updated
        })
      }
      setToast(`Menu kemarin disalin ke ${SLOT_LABELS[slotKey]}`)
    } catch {
      await enqueueOutbox({
        clientId,
        userId: snapshot.user.id,
        kind: "meal_create",
        payload,
      })
      setPendingSync((c) => c + 1)
      setToast(`Menu kemarin disalin ke ${SLOT_LABELS[slotKey]} (menunggu online)`)
    }
  }

  function openEditMeal(meal: MealRecord) {
    const totals = sumMacroTotals(meal.items)
    const label = meal.items.map((it) => it.food).join(", ")
    setEditingMeal(meal)
    setEditFood(label)
    setEditSlot(meal.slot)
    setEditBase(totals)
    setEditMult(1)
    setEditKcal(String(totals.kcal))
    setEditProtein(String(totals.proteinG))
    setEditCarbs(String(totals.carbsG))
    setEditFat(String(totals.fatG))
  }

  function applyEditMultiplier(mult: number) {
    if (!editBase) return
    setEditMult(mult)
    setEditKcal(String(Math.round(editBase.kcal * mult)))
    setEditProtein(String(Math.round(editBase.proteinG * mult)))
    setEditCarbs(String(Math.round(editBase.carbsG * mult)))
    setEditFat(String(Math.round(editBase.fatG * mult)))
  }

  async function handleSaveEditMeal(e: React.FormEvent) {
    e.preventDefault()
    if (!editingMeal) return
    const cleanName = editFood.trim()
    const kcal = Math.max(0, Math.round(Number(editKcal) || 0))
    const proteinG = Math.max(0, Math.round(Number(editProtein) || 0))
    const carbsG = Math.max(0, Math.round(Number(editCarbs) || 0))
    const fatG = Math.max(0, Math.round(Number(editFat) || 0))
    if (!cleanName) return

    setEditSaving(true)
    const newItems = [
      {
        food: cleanName,
        portionText:
          PORTION_MULTIPLIERS.find((p) => p.mult === editMult)?.label.replace("×", " porsi") ??
          "1 porsi",
        grams: Math.max(1, Math.round(100 * editMult)),
        kcal,
        proteinG,
        carbsG,
        fatG,
        confidence: "high" as const,
        quantity: 1,
      },
    ]

    const mealId = editingMeal.id
    const updatedMeal: MealRecord = {
      ...editingMeal,
      slot: editSlot,
      items: newItems.map((it, idx) => ({ ...it, id: `${mealId}-ed-${idx}` })),
    }

    setSnapshot((prev) => {
      const next: BootstrapSnapshot = {
        ...prev,
        todayMeals: {
          ...prev.todayMeals,
          meals: prev.todayMeals.meals.map((m) => (m.id === mealId ? updatedMeal : m)),
        },
        history30d: {
          ...prev.history30d,
          mealsInRange: prev.history30d.mealsInRange.map((m) =>
            m.id === mealId ? updatedMeal : m
          ),
        },
      }
      void saveCachedBootstrap(next)
      return next
    })
    setEditingMeal(null)

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      const res = await fetch(`/api/meals/${encodeURIComponent(mealId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slot: editSlot, items: newItems }),
      })
      if (!res.ok) throw new Error("SERVER_ERR")
      setToast("Perubahan tersimpan")
    } catch {
      await enqueueOutbox({
        clientId: crypto.randomUUID(),
        userId: snapshot.user.id,
        kind: "meal_update",
        payload: { mealId, slot: editSlot, items: newItems },
      })
      setPendingSync((c) => c + 1)
      setToast("Perubahan disimpan di HP")
    } finally {
      setEditSaving(false)
    }
  }

  async function handleSaveMealAsFavorite() {
    if (!editingMeal) return
    const cleanName = editFood.trim() || editingMeal.items[0]?.food || "Menu Favorit"
    const kcal = Math.max(0, Math.round(Number(editKcal) || 0))
    const proteinG = Math.max(0, Math.round(Number(editProtein) || 0))
    const carbsG = Math.max(0, Math.round(Number(editCarbs) || 0))
    const fatG = Math.max(0, Math.round(Number(editFat) || 0))

    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          defaultSlot: editSlot,
          items: [
            {
              food: cleanName,
              portionText: "1 porsi",
              grams: Math.max(1, Math.round(100 * editMult)),
              kcal,
              proteinG,
              carbsG,
              fatG,
              quantity: 1,
            },
          ],
        }),
      })
      if (res.ok) {
        const data = (await res.json()) as {
          favorite?: BootstrapSnapshot["favorites"][number]
        }
        if (data.favorite) {
          setSnapshot((prev) => ({
            ...prev,
            favorites: [data.favorite!, ...prev.favorites],
          }))
        }
        setToast(`"${cleanName}" disimpan ke Favorit`)
      }
    } catch {
      setToast("Perlu internet untuk menyimpan ke Favorit")
    }
  }

  async function handleDeleteMeal(meal: MealRecord) {
    if (lastDeleted) {
      window.clearTimeout(lastDeleted.timerId)
    }

    const nextSnapshot: BootstrapSnapshot = {
      ...snapshot,
      todayMeals: {
        ...snapshot.todayMeals,
        meals: snapshot.todayMeals.meals.filter((m) => m.id !== meal.id),
      },
      history30d: {
        ...snapshot.history30d,
        mealsInRange: snapshot.history30d.mealsInRange.filter((m) => m.id !== meal.id),
      },
    }
    setSnapshot(nextSnapshot)
    void saveCachedBootstrap(nextSnapshot)
    setEditingMeal(null)

    const timerId = window.setTimeout(() => {
      setLastDeleted(null)
    }, 6000)
    setLastDeleted({ meal, timerId })
    setToast("Catatan dihapus")

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      await fetch(`/api/meals/${encodeURIComponent(meal.id)}`, { method: "DELETE" })
    } catch {
      await enqueueOutbox({
        clientId: crypto.randomUUID(),
        userId: snapshot.user.id,
        kind: "meal_delete",
        payload: { mealId: meal.id },
      })
      setPendingSync((c) => c + 1)
    }
  }

  async function handleUndoDelete() {
    if (!lastDeleted) return
    window.clearTimeout(lastDeleted.timerId)
    const { meal } = lastDeleted
    setLastDeleted(null)

    const restoredId = crypto.randomUUID()
    const restoredMeal: MealRecord = { ...meal, id: restoredId, clientId: restoredId }

    setSnapshot((prev) => {
      const restoredToToday = meal.localDate === prev.today
      const updated: BootstrapSnapshot = {
        ...prev,
        todayMeals: restoredToToday
          ? { ...prev.todayMeals, meals: [...prev.todayMeals.meals, restoredMeal] }
          : prev.todayMeals,
        history30d: !restoredToToday
          ? {
              ...prev.history30d,
              mealsInRange: [...prev.history30d.mealsInRange, restoredMeal],
            }
          : prev.history30d,
      }
      void saveCachedBootstrap(updated)
      return updated
    })

    const tz = snapshot.profile?.timezone ?? "Asia/Jakarta"
    const normalizedSource: "manual" | "scan" | "favorite" | "photo" =
      meal.source === "favorite"
        ? "favorite"
        : meal.source === "scan"
          ? "scan"
          : meal.source === "photo"
            ? "photo"
            : "manual"
    const payload = {
      clientId: restoredId,
      eatenAt: meal.eatenAt,
      timezone: tz,
      slot: meal.slot,
      source: normalizedSource,
      items: meal.items.map((it) => ({
        food: it.food,
        portionText: it.portionText,
        grams: it.grams,
        kcal: it.kcal,
        proteinG: it.proteinG,
        carbsG: it.carbsG,
        fatG: it.fatG,
        confidence: it.confidence,
        quantity: it.quantity || 1,
      })),
    }

    try {
      if (!navigator.onLine) throw new Error("OFFLINE")
      const res = await fetch("/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const savedData = (await res.json()) as { mealId?: string }
      if (savedData.mealId) {
        setSnapshot((prev) => {
          const updated: BootstrapSnapshot = {
            ...prev,
            todayMeals: {
              ...prev.todayMeals,
              meals: prev.todayMeals.meals.map((m) =>
                m.clientId === restoredId ? { ...m, id: savedData.mealId! } : m
              ),
            },
          }
          void saveCachedBootstrap(updated)
          return updated
        })
      }
      setToast("Catatan dikembalikan")
    } catch {
      await enqueueOutbox({
        clientId: restoredId,
        userId: snapshot.user.id,
        kind: "meal_create",
        payload,
      })
      setPendingSync((c) => c + 1)
      setToast("Catatan dikembalikan (menunggu online)")
    }
  }

  function dismissChecklist() {
    try {
      window.localStorage.setItem(checklistStorageKey, "1")
      window.dispatchEvent(new Event("nalar-checklist"))
    } catch {
      // ignore storage failure
    }
  }

  async function handlePhotoSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    setFormError("")
    if (!navigator.onLine) {
      setFormError("Foto makanan butuh koneksi internet. Gunakan pencarian makanan di atas.")
      return
    }
    if (!snapshot.aiStatus.hasKey) {
      setFormError("Kunci Google Gemini belum diisi. Atur dulu di halaman Saya.")
      return
    }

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
        setFormError(data.error || "Gagal membaca foto makanan")
        setScanning(false)
        return
      }
      savePendingDraft({
        slot: slotInput,
        assumption: data.draft.assumption,
        model: data.model,
        thumbnail: thumbnailDataUrl,
        items: data.draft.items,
      })
      router.push("/catat/draf")
    } catch {
      setFormError("Gagal memproses foto makanan")
      setScanning(false)
    }
  }

  const firstName = snapshot.user.name.trim().split(/\s+/)[0] || "Kamu"
  const isViewingToday = selectedDate === snapshot.today
  const kcalRatio = target.kcal > 0 ? summary.eaten.kcal / target.kcal : 0

  return (
    <AppShell
      isOnline={isOnline}
      pendingSyncCount={pendingSync}
      userId={snapshot.user.id}
      userName={snapshot.user.name}
      userEmail={snapshot.user.email}
    >
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber px-4 py-2 text-sm font-bold text-ink shadow-xs"
        >
          <span>{toast}</span>
          <div className="flex items-center gap-3">
            {lastDeleted && (
              <button
                type="button"
                onClick={() => void handleUndoDelete()}
                className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1 text-xs font-bold text-paper hover:bg-ink/85 cursor-pointer"
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                <span>Urungkan</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setToast("")
                setLastDeleted(null)
              }}
              className="underline text-xs cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Dismissible Beginner Checklist — hidden automatically once initial goals are done */}
      {!checklistDismissed &&
        !(snapshot.todayMeals.meals.length > 0 && snapshot.weighInSummary.weighIns.length > 0) && (
        <aside
          aria-label="Panduan langkah pertama"
          className="mb-4 rounded-2xl border border-line bg-paper px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-[0_6px_18px_-14px_rgba(24,26,34,0.12)]"
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="font-extrabold text-ink">Baru mulai?</span>
            <span className="inline-flex items-center gap-1 text-leaf-deep font-semibold">
              <Check className="size-3.5" aria-hidden="true" />
              1. Profil &amp; target siap
            </span>
            <a
              href="#catat-cepat-card"
              className={`inline-flex items-center gap-1 font-semibold hover:underline ${
                snapshot.todayMeals.meals.length > 0 ? "text-leaf-deep" : "text-violet-deep"
              }`}
            >
              {snapshot.todayMeals.meals.length > 0 ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : null}
              <span>2. Catat 1 makan</span>
            </a>
            <Link
              href="/berat"
              prefetch={false}
              className={`inline-flex items-center gap-1 font-semibold hover:underline ${
                snapshot.weighInSummary.weighIns.length > 0 ? "text-leaf-deep" : "text-violet-deep"
              }`}
            >
              {snapshot.weighInSummary.weighIns.length > 0 ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : null}
              <span>3. Timbang pagi</span>
            </Link>
            <Link
              href="/panduan"
              className="font-bold text-ink underline underline-offset-2 hover:text-violet-deep"
            >
              Buka Panduan →
            </Link>
          </div>
          <button
            type="button"
            onClick={dismissChecklist}
            aria-label="Sembunyikan panduan awal"
            className="text-xs font-semibold text-muted hover:text-ink cursor-pointer inline-flex items-center gap-1"
          >
            <span>Tutup</span>
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </aside>
      )}

      {/* Row 1: Greeting Left + Wide Pill Search Bar Right */}
      <div className="mb-4 flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
        <div className="lg:w-[320px] shrink-0">
          <h1 className="type-page-title text-ink">
            <span className="font-normal">Halo, </span>
            <span className="font-extrabold">{firstName}</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-0.5 tabular-nums">
            {activeMeals.length === 0
              ? `Belum ada catatan untuk ${isViewingToday ? "hari ini" : formatShortDate(selectedDate)}`
              : `${activeMeals.length} catatan (${formatKcal(summary.eaten.kcal)} dari ${formatKcal(target.kcal)} kkal) · ${GOAL_PRESETS[goalMode].shortLabel}`}
          </p>
        </div>

        {/* Mobile Quick Jump Pills */}
        <div className="flex lg:hidden items-center gap-2">
          <a
            href="#catat-cepat-card"
            className="flex-1 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-amber text-ink text-xs font-extrabold shadow-xs"
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>Catat cepat</span>
          </a>
          <Link
            href="/catat?tab=foto"
            prefetch={false}
            className="flex-1 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-violet text-paper text-xs font-bold shadow-xs"
          >
            <Camera className="size-4" aria-hidden="true" />
            <span>Foto Makanan</span>
          </Link>
        </div>

        <div className="relative flex-1">
          <div className="flex items-center h-11 bg-paper border border-line rounded-full px-4 gap-3 shadow-[0_6px_20px_-14px_rgba(24,26,34,0.12)] focus-within:border-violet">
            <Search className="size-4 text-muted shrink-0" aria-hidden="true" />
            <input
              type="search"
              aria-label="Cari makanan Indonesia atau favorit"
              placeholder="Cari makanan Indonesia, favorit, atau riwayat..."
              value={topSearch}
              onFocus={() => setShowTopHits(true)}
              onBlur={() => setShowTopHits(false)}
              onChange={(e) => {
                setTopSearch(e.target.value)
                setShowTopHits(true)
              }}
              className="w-full bg-transparent text-base md:text-sm text-ink placeholder:text-muted focus:outline-none"
            />
            <Link
              href="/catat"
              prefetch={false}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-tint-lavender px-3 py-1 text-xs font-bold text-violet-deep hover:bg-lavender transition-colors shrink-0"
            >
              <span>Daftar Menu</span>
            </Link>
          </div>

          {showTopHits && topSearchHits.length > 0 && (
            <ul
              aria-label="Hasil pencarian cepat"
              className="absolute z-30 left-0 right-0 mt-2 bg-paper border border-line rounded-2xl divide-y divide-line overflow-hidden shadow-[0_14px_34px_-12px_rgba(24,26,34,0.16)]"
            >
              {topSearchHits.map((hit) => (
                <li key={hit.id}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault()
                      applyFoodHit(hit)
                    }}
                    className="w-full text-left px-5 py-3 hover:bg-mist flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink truncate">{hit.name}</p>
                      <p className="text-xs text-muted">{hit.portionText}</p>
                    </div>
                    <span className="text-xs font-extrabold text-ink bg-tint-amber px-2.5 py-1 rounded-full tabular-nums shrink-0">
                      {hit.kcal} kkal
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Main 3-Column Bento Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[330px_1fr] xl:grid-cols-[315px_1.35fr_315px] gap-4 items-start">
        {/* COLUMN 2 ON DESKTOP (Pastel 2x2 Report + Macro Rings + 7d Violet Bars) */}
        <div className="order-1 lg:col-start-2 lg:row-start-1 xl:col-start-2 space-y-4">
          {/* Top Center Bento Card: Report (2x2 Pastel Gauges matching FlavorFit) */}
          <section aria-label="Laporan hari ini dan minggu ini" className="bento-card p-4 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <h2 className="type-card-title text-ink">
                  {isViewingToday ? "Hari ini" : formatShortDate(selectedDate)}
                </h2>
                <InfoTip
                  title="Ringkasan Laporan"
                  body="Angka kiri-kanan ini menunjukkan kalori, protein, berat pagi, dan konsistensi 7 hari terakhir."
                />
                <span className="text-xs font-medium text-muted hidden sm:inline">
                  Target minggu ini
                </span>
              </div>
              <span className="text-xs font-semibold text-muted tabular-nums">
                {formatShortDate(selectedDate)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {/* Tile 1: Soft Sky Blue Wave — Consistency */}
              <Link
                href="/riwayat"
                prefetch={false}
                className="bg-tint-sky rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between gap-1.5 hover:brightness-[0.98] transition-all"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-ink">Konsistensi</span>
                  <span className="text-[11px] font-semibold text-muted tabular-nums">
                    {stats7d.loggedDays}/7 hari
                  </span>
                </div>

                <SparkWaveSvg
                  values={stats7d.series.map((v) => Math.max(200, v))}
                  strokeColor="#2B84D8"
                  fillColor="rgba(43, 132, 216, 0.22)"
                  smoothWave
                />

                <div className="flex flex-wrap items-baseline justify-between gap-x-1.5 gap-y-0.5">
                  <span className="type-kpi-value text-ink whitespace-nowrap">
                    {stats7d.avgKcal !== null ? `${formatKcal(stats7d.avgKcal)}` : "tidak dicatat"}
                  </span>
                  <span className="text-[11px] font-medium text-muted">
                    {stats7d.avgKcal !== null ? "kkal/hari" : "belum ada"}
                  </span>
                </div>
              </Link>

              {/* Tile 2: Soft Amber Arc — Morning Weight */}
              <Link
                href="/berat"
                prefetch={false}
                className="bg-tint-amber rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between gap-1.5 hover:brightness-[0.98] transition-all"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-ink">Berat Badan</span>
                  <Scale className="size-3.5 text-carbs" aria-hidden="true" />
                </div>

                <SemiGaugeArc
                  ratio={weightGaugeRatio}
                  accentColor="#E5A21A"
                  trackColor="rgba(229,162,26,0.22)"
                  showThumb
                />

                <div className="flex flex-wrap items-baseline justify-between gap-x-1.5 gap-y-0.5 pt-0.5">
                  <span className="type-kpi-value text-ink whitespace-nowrap">
                    {formatKg(latestWeightKg)} kg
                  </span>
                  <span className="text-[11px] font-semibold text-muted tabular-nums">
                    {formatWeightDelta(snapshot.weighInSummary.suggestion.weeklyChangeKg)}
                  </span>
                </div>
              </Link>

              {/* Tile 3: Soft Lime Sparkline — Daily Protein */}
              <div className="bg-tint-lime rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-ink">Protein</span>
                  <span className="text-[11px] font-semibold text-muted tabular-nums">
                    Target {formatKcal(target.proteinG)} g
                  </span>
                </div>

                <SparkWaveSvg
                  values={[
                    Math.max(10, Math.round(target.proteinG * 0.2)),
                    Math.max(20, Math.round(summary.eaten.proteinG * 0.5)),
                    Math.max(15, Math.round(summary.eaten.proteinG * 0.35)),
                    Math.max(25, summary.eaten.proteinG),
                    Math.max(22, Math.round(summary.eaten.proteinG * 0.85)),
                    Math.max(30, summary.eaten.proteinG + 6),
                  ]}
                  strokeColor="#56B524"
                  fillColor="rgba(86, 181, 36, 0.14)"
                />

                <div className="flex flex-wrap items-baseline justify-between gap-x-1.5 gap-y-0.5">
                  <span className="type-kpi-value text-ink whitespace-nowrap">
                    {formatKcal(summary.eaten.proteinG)} g
                  </span>
                  <span className="text-[11px] font-medium text-muted tabular-nums">
                    dari {formatKcal(target.proteinG)} g
                  </span>
                </div>
              </div>

              {/* Tile 4: Soft Coral Arc — Daily Calories */}
              <div className="bg-tint-coral rounded-2xl p-3 sm:p-3.5 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-ink">Kalori</span>
                  <span className="text-[11px] font-semibold text-muted tabular-nums">
                    Target {formatKcal(target.kcal)}
                  </span>
                </div>

                <SemiGaugeArc
                  ratio={kcalRatio}
                  accentColor={summary.overKcal > 0 ? "#C6352E" : "#E2554D"}
                  trackColor="rgba(226,85,77,0.18)"
                  centerIcon={
                    <Flame
                      className={`size-4 ${summary.overKcal > 0 ? "text-danger" : "text-coral"}`}
                      aria-hidden="true"
                    />
                  }
                />

                <div className="flex flex-wrap items-baseline justify-between gap-x-1.5 gap-y-0.5 pt-0.5">
                  <div className="whitespace-nowrap">
                    <span className="type-kpi-value text-ink">
                      {formatKcal(summary.eaten.kcal)}
                    </span>
                    <span className="text-[11px] font-bold text-muted ml-0.5">kkal</span>
                  </div>
                  <span className="text-[11px] font-bold text-ink tabular-nums whitespace-nowrap">
                    {summary.overKcal > 0
                      ? `Lebih ${formatKcal(summary.overKcal)}`
                      : `Sisa ${formatKcal(summary.remaining.kcal)}`}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Bottom Center Pair: Daily Macro Rings + 7-Day Activity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <section aria-label="Asupan harian" className="bento-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="type-card-title text-ink inline-flex items-center gap-1.5">
                  <span>Asupan harian</span>
                  <InfoTip
                    title="Apa itu Protein, Karbo, dan Lemak?"
                    body="Protein menjaga otot, Karbohidrat memberi tenaga seharian, dan Lemak sehat membantu hormon tubuh. Kamu tidak harus pas 100%, cukup jadikan patokan."
                  />
                </h2>
                <span className="text-xs font-bold text-violet-deep tabular-nums">
                  {clampRatioPct(kcalRatio)}%
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <CircularMacroRing
                  label="Lemak"
                  grams={summary.eaten.fatG}
                  targetGrams={target.fatG}
                  strokeColor="#156E60"
                  bgClass="bg-tint-mint"
                />
                <CircularMacroRing
                  label="Protein"
                  grams={summary.eaten.proteinG}
                  targetGrams={target.proteinG}
                  strokeColor="#D9821E"
                  bgClass="bg-tint-amber"
                />
                <CircularMacroRing
                  label="Karbo"
                  grams={summary.eaten.carbsG}
                  targetGrams={target.carbsG}
                  strokeColor="#6351E2"
                  bgClass="bg-tint-lavender"
                />
              </div>

              <div className="pt-2 border-t border-line space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-ink tabular-nums">
                  <span>{formatKcal(summary.eaten.kcal)} dari {formatKcal(target.kcal)} kkal</span>
                  <span className="text-muted">5 waktu makan</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
                  {SLOT_KEYS.map((k) => {
                    const filled = mealsBySlot[k].length > 0
                    return (
                      <div
                        key={k}
                        className={`h-2 rounded-full transition-colors ${
                          filled ? "bg-leaf" : "bg-mist"
                        }`}
                      />
                    )
                  })}
                </div>
              </div>
            </section>

            <section aria-label="Grafik aktivitas 7 hari" className="bento-card p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="type-card-title text-ink">Aktivitas 7 hari</h2>
                  <p className="text-[11px] text-muted">Ketuk hari untuk melihat catatan</p>
                </div>
                <Link
                  href="/riwayat"
                  prefetch={false}
                  aria-label="Lihat riwayat lengkap"
                  className="inline-flex size-8 items-center justify-center rounded-full bg-ink text-paper hover:bg-ink/85 transition-colors"
                >
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="flex items-end gap-2 h-28 pt-2">
                {weekDays.map((d) => {
                  const pct =
                    d.hasEntries && d.totalKcal !== null
                      ? Math.min(100, Math.round((d.totalKcal / Math.max(1, target.kcal)) * 100))
                      : 0
                  const wd = shortWeekday(d.date)
                  const isSel = d.date === selectedDate

                  return (
                    <button
                      key={d.date}
                      type="button"
                      onClick={() => setSelectedDate(d.date)}
                      title={`${formatShortDate(d.date)}: ${
                        d.hasEntries && d.totalKcal !== null
                          ? `${formatKcal(d.totalKcal)} kkal`
                          : "tidak dicatat"
                      }`}
                      className="flex-1 flex flex-col items-center gap-1 h-full justify-end cursor-pointer"
                    >
                      <span className="text-[10px] font-bold text-violet-deep tabular-nums min-h-[14px]">
                        {isSel && d.hasEntries ? `${pct}%` : ""}
                      </span>
                      <div className="w-full flex-1 flex items-end bg-mist rounded-full p-0.5 overflow-hidden">
                        <div
                          className={`w-full rounded-full transition-all duration-300 ${
                            d.hasEntries
                              ? isSel
                                ? "bg-violet"
                                : "bg-[#D5CDFC]"
                              : "bg-line/70"
                          }`}
                          style={{ height: d.hasEntries ? `${Math.max(18, pct)}%` : "14%" }}
                        />
                      </div>
                      <span
                        className={`text-[11px] font-bold ${
                          isSel ? "text-ink" : "text-muted"
                        }`}
                      >
                        {wd.dayName.slice(0, 3)}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          </div>
        </div>

        {/* COLUMN 1 ON DESKTOP (Schedule Timeline with 30-day navigation & 5 Meal Slots) */}
        <section
          aria-label="Jadwal makan hari ini"
          className="order-2 lg:col-start-1 lg:row-start-1 bento-card p-4 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="type-card-title text-ink flex items-center gap-1.5">
              <Clock className="size-4 text-ink" aria-hidden="true" />
              <span>Jadwal hari ini</span>
            </h2>
            <div className="flex items-center gap-1.5">
              {!isViewingToday && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(snapshot.today)}
                  className="rounded-full bg-tint-lavender px-2.5 py-1 text-[11px] font-bold text-violet-deep hover:bg-lavender cursor-pointer"
                >
                  Hari ini
                </button>
              )}
              <Link
                href="/catat"
                prefetch={false}
                aria-label="Kelola semua catatan makan"
                className="inline-flex size-8 items-center justify-center rounded-full text-muted hover:bg-mist hover:text-ink transition-colors"
              >
                <Pencil className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Horizontal 7-Day Window over 30 Days */}
          <div className="flex items-center gap-1" role="group" aria-label="Pilih tanggal 30 hari terakhir">
            <button
              type="button"
              aria-label="Hari sebelumnya"
              disabled={selectedIndex30d <= 0}
              onClick={() => {
                if (selectedIndex30d > 0) setSelectedDate(allDays30d[selectedIndex30d - 1].date)
              }}
              className="inline-flex size-7 items-center justify-center rounded-full text-muted hover:bg-mist hover:text-ink disabled:opacity-30 cursor-pointer shrink-0"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-7 gap-1 flex-1">
              {scheduleWeekDays.map((d) => {
                const { dayName, dayNum } = shortWeekday(d.date)
                const active = d.date === selectedDate
                return (
                  <button
                    key={d.date}
                    type="button"
                    onClick={() => setSelectedDate(d.date)}
                    className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-center transition-colors cursor-pointer ${
                      active
                        ? "bg-amber text-ink font-extrabold shadow-xs"
                        : "text-ink hover:bg-mist"
                    }`}
                  >
                    <span className="text-xs font-extrabold tabular-nums leading-none">
                      {dayNum}
                    </span>
                    <span className="text-[10px] font-medium text-muted mt-0.5 leading-none">
                      {dayName.slice(0, 3)}
                    </span>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              aria-label="Hari berikutnya"
              disabled={selectedIndex30d === -1 || selectedIndex30d >= allDays30d.length - 1}
              onClick={() => {
                if (selectedIndex30d >= 0 && selectedIndex30d < allDays30d.length - 1) {
                  setSelectedDate(allDays30d[selectedIndex30d + 1].date)
                }
              }}
              className="inline-flex size-7 items-center justify-center rounded-full text-muted hover:bg-mist hover:text-ink disabled:opacity-30 cursor-pointer shrink-0"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>

          {/* Vertical Timeline of 5 Meal Slots */}
          <div className="relative pl-5 space-y-2.5 pt-1">
            <div
              aria-hidden="true"
              className="absolute left-[9px] top-3 bottom-4 w-px border-l border-dashed border-line"
            />

            {SLOT_KEYS.map((slotKey) => {
              const slotMeals = mealsBySlot[slotKey]
              const hasMeals = slotMeals.length > 0
              const yesterdayMeals = yesterdayBySlot[slotKey]
              const slotTotalKcal = slotMeals.reduce(
                (acc, m) =>
                  acc +
                  m.items.reduce((s, it) => s + Math.round(it.kcal * (it.quantity || 1)), 0),
                0
              )
              const estSlotTarget = slotTargets[slotKey]

              return (
                <div key={slotKey} className="relative space-y-1.5">
                  {/* Green Leaf Check Timeline Node */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-5 top-0.5 flex size-[18px] items-center justify-center rounded-full border ${
                      hasMeals
                        ? "bg-leaf border-leaf text-paper"
                        : "bg-paper border-line text-transparent"
                    }`}
                  >
                    <Check className="size-3" strokeWidth={3} />
                  </span>

                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-bold text-ink leading-snug">
                          {SLOT_LABELS[slotKey]}
                        </h3>
                        <span className="text-[11px] font-medium text-muted tabular-nums">
                          {SLOT_DEFAULT_TIMES[slotKey]} · {slotSplit[slotKey]}%
                        </span>
                      </div>
                      {!hasMeals && (
                        <p className="text-[11px] text-muted tabular-nums">
                          Saran porsi ±{formatKcal(estSlotTarget)} kkal
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!hasMeals && isViewingToday && yesterdayMeals.length > 0 && (
                        <button
                          type="button"
                          onClick={() => void handleCopySlotYesterday(slotKey)}
                          title="Salin menu kemarin ke waktu makan ini"
                          className="inline-flex items-center gap-1 rounded-full bg-tint-lavender px-2 py-1 text-[10px] font-bold text-violet-deep hover:bg-lavender cursor-pointer"
                        >
                          <Copy className="size-3" aria-hidden="true" />
                          <span>Salin kemarin</span>
                        </button>
                      )}
                      <Link
                        href={`/catat?slot=${slotKey}`}
                        prefetch={false}
                        aria-label={`Tambah makan di ${SLOT_LABELS[slotKey]}`}
                        className="inline-flex size-8 items-center justify-center rounded-full bg-mist text-ink hover:bg-amber transition-colors shrink-0"
                      >
                        <Plus className="size-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>

                  {hasMeals && (
                    <ul className="space-y-1.5">
                      {slotMeals.map((m) => {
                        const mealKcal = m.items.reduce(
                          (s, it) => s + Math.round(it.kcal * (it.quantity || 1)),
                          0
                        )
                        const foodLabel = m.items.map((it) => it.food).join(", ")
                        return (
                          <li
                            key={m.id}
                            className="rounded-xl bg-mist/80 border border-line p-2 flex items-center justify-between gap-2 hover:border-violet/50 transition-colors"
                          >
                            <button
                              type="button"
                              onClick={() => openEditMeal(m)}
                              aria-label={`Ubah ${foodLabel}`}
                              className="flex flex-1 items-center gap-2 min-w-0 text-left cursor-pointer"
                            >
                              {m.thumbnail && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={m.thumbnail}
                                  alt={m.items[0]?.food ?? "Foto makanan"}
                                  width={32}
                                  height={32}
                                  className="size-8 rounded-lg object-cover border border-line shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-ink truncate">
                                  {foodLabel}
                                </p>
                                <div className="flex items-center gap-1.5 text-[11px]">
                                  <Badge variant={SLOT_BADGE_VARIANT[slotKey]} className="px-1.5 py-0 text-[10px]">
                                    {SLOT_LABELS[slotKey]}
                                  </Badge>
                                  <span className="font-bold text-ink tabular-nums">
                                    {formatKcal(mealKcal)} kkal
                                  </span>
                                </div>
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleDeleteMeal(m)}
                              aria-label={`Hapus ${m.items[0]?.food ?? "makanan"}`}
                              className="inline-flex size-7 items-center justify-center rounded-full text-muted hover:text-danger hover:bg-paper cursor-pointer shrink-0"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </button>
                          </li>
                        )
                      })}
                      <p className="text-[11px] font-bold text-muted tabular-nums">
                        Total slot: {formatKcal(slotTotalKcal)} kkal · ketuk item untuk ubah
                      </p>
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* COLUMN 3 ON DESKTOP: Quick Log / Favorites + Vibrant Violet Photo Feature Card */}
        <div className="order-3 lg:col-start-2 lg:row-start-2 xl:col-start-3 xl:row-start-1 space-y-4">
          <section
            id="catat-cepat-card"
            aria-label="Catat cepat dan favorit"
            className="bento-card p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex rounded-full bg-mist p-1">
                <button
                  type="button"
                  onClick={() => setRightTab("cepat")}
                  className={`px-3 py-1 text-xs font-bold rounded-full cursor-pointer transition-colors ${
                    rightTab === "cepat" ? "bg-paper text-ink shadow-xs" : "text-muted hover:text-ink"
                  }`}
                >
                  Catat cepat
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab("favorit")}
                  className={`px-3 py-1 text-xs font-bold rounded-full cursor-pointer transition-colors ${
                    rightTab === "favorit" ? "bg-paper text-ink shadow-xs" : "text-muted hover:text-ink"
                  }`}
                >
                  Favorit ({snapshot.favorites.length})
                </button>
              </div>

              <Link
                href="/catat"
                prefetch={false}
                aria-label="Buka halaman Catat lengkap"
                className="inline-flex size-8 items-center justify-center rounded-full bg-ink text-paper hover:bg-ink/85 transition-colors"
              >
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            {rightTab === "cepat" ? (
              <form onSubmit={handleQuickSave} className="space-y-2.5">
                <div className="relative">
                  <Input
                    label="Nama makanan"
                    placeholder="Contoh: Nasi putih, Dada ayam..."
                    value={foodQuery}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setShowSuggestions(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setShowSuggestions(false)
                    }}
                    onChange={(e) => {
                      setFoodQuery(e.target.value)
                      setShowSuggestions(true)
                    }}
                    required
                  />
                  {showSuggestions && quickHits.length > 0 && (
                    <ul
                      aria-label="Saran makanan"
                      className="absolute z-20 left-0 right-0 mt-1 bg-paper border border-line rounded-xl divide-y divide-line overflow-hidden shadow-md"
                    >
                      {quickHits.map((hit) => (
                        <li key={hit.id}>
                          <button
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              applyFoodHit(hit)
                            }}
                            className="w-full text-left px-3.5 py-2 hover:bg-mist flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="text-sm font-medium text-ink truncate">
                              {hit.name}
                            </span>
                            <span className="text-xs font-bold text-ink tabular-nums shrink-0">
                              {hit.kcal} kkal
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Quick Household Portion Scale Pills */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-muted inline-flex items-center gap-1">
                    <span>Porsi:</span>
                    <InfoTip
                      title="Skala Porsi Cepat"
                      body="Pilih setengah (½×), satu porsi normal (1×), agak banyak (1½×), atau dua kali lipat (2×). Kalori dan gizi langsung ikut berubah."
                    />
                  </span>
                  <div className="flex items-center gap-1" role="group" aria-label="Pilih porsi cepat">
                    {PORTION_MULTIPLIERS.map((p) => (
                      <button
                        key={p.mult}
                        type="button"
                        onClick={() => applyPortionMultiplier(p.mult)}
                        aria-pressed={portionMult === p.mult}
                        className={`min-h-[28px] px-2.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                          portionMult === p.mult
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
                    label="Kalori, kkal"
                    type="number"
                    min={0}
                    value={kcalInput}
                    onChange={(e) => {
                      setBaseMacros(null)
                      setKcalInput(e.target.value)
                    }}
                    required
                  />
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="quick-slot-select" className="text-xs sm:text-sm font-semibold text-ink">
                      Waktu makan
                    </label>
                    <select
                      id="quick-slot-select"
                      value={slotInput}
                      onChange={(e) => setSlotInput(e.target.value as SlotKey)}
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

                <div>
                  <button
                    type="button"
                    onClick={() => setShowMacroInputs((v) => !v)}
                    aria-expanded={showMacroInputs}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-violet-deep hover:underline cursor-pointer"
                  >
                    <span>
                      {showMacroInputs
                        ? "Sembunyikan detail gizi"
                        : "Detail gizi (Protein, Karbo, Lemak)"}
                    </span>
                    {showMacroInputs ? (
                      <ChevronUp className="size-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="size-3.5" aria-hidden="true" />
                    )}
                  </button>

                  {!showMacroInputs &&
                    (Number(proteinInput) > 0 || Number(carbsInput) > 0 || Number(fatInput) > 0) && (
                      <p className="mt-1 text-[11px] font-semibold text-muted tabular-nums">
                        Terisi: P {proteinInput}g · K {carbsInput}g · L {fatInput}g
                      </p>
                    )}

                  {showMacroInputs && (
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      <Input
                        label="Protein, g"
                        type="number"
                        min={0}
                        value={proteinInput}
                        onChange={(e) => setProteinInput(e.target.value)}
                      />
                      <Input
                        label="Karbo, g"
                        type="number"
                        min={0}
                        value={carbsInput}
                        onChange={(e) => setCarbsInput(e.target.value)}
                      />
                      <Input
                        label="Lemak, g"
                        type="number"
                        min={0}
                        value={fatInput}
                        onChange={(e) => setFatInput(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-bold text-danger">
                    {formError}
                  </p>
                )}

                <Button type="submit" variant="amber" loading={saving} className="w-full">
                  Simpan
                </Button>
              </form>
            ) : (
              <div className="space-y-3">
                {snapshot.favorites.length === 0 ? (
                  <p className="text-xs text-muted py-4 leading-relaxed">
                    Belum ada menu favorit. Simpan makanan yang sering kamu makan agar mudah dicatat ulang.
                  </p>
                ) : (
                  <ul className="divide-y divide-line">
                    {snapshot.favorites.map((fav) => (
                      <li key={fav.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-ink truncate">{fav.name}</p>
                          <p className="text-xs text-muted tabular-nums">
                            {formatKcal(fav.totalKcal)} kkal · {SLOT_LABELS[(fav.defaultSlot as SlotKey) || "makan_siang"]}
                          </p>
                        </div>
                        <Button
                          variant="amber"
                          className="min-h-[36px] px-3.5 text-xs shrink-0"
                          onClick={() => void quickLogFavorite(fav)}
                        >
                          <Bookmark className="size-3.5" aria-hidden="true" />
                          <span>Catat</span>
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  href="/catat"
                  prefetch={false}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[44px] w-full rounded-full border border-line bg-mist text-xs font-bold text-ink hover:border-violet transition-colors"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Susun Menu Lengkap</span>
                </Link>
              </div>
            )}
          </section>

          {/* Bottom Right Feature Card: Vibrant Violet Foto Makanan Pintar Card */}
          <section
            aria-label="Foto makanan pintar"
            className="cta-violet-band text-paper rounded-3xl p-4 space-y-3 shadow-[0_14px_32px_-16px_rgba(99,81,226,0.55)]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-paper/15 px-3 py-1 text-[11px] font-bold text-paper tabular-nums">
                <Sparkles className="size-3.5 text-lime" aria-hidden="true" />
                <span>{snapshot.scansUsedToday}/{snapshot.scanLimit} foto hari ini</span>
              </span>
              {!isOnline && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-lime">
                  <WifiOff className="size-3" aria-hidden="true" />
                  Offline
                </span>
              )}
            </div>

            <div className="space-y-1">
              <h2 className="type-card-title text-paper leading-snug">
                Foto Makanan Pintar
              </h2>
              <p className="text-xs leading-relaxed text-paper/85">
                {snapshot.aiStatus.hasKey
                  ? "Foto piringmu untuk perkiraan kalori dan gizi otomatis."
                  : "Masukkan kunci Gemini di Saya untuk mengaktifkan scan foto."}
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoSelected}
              className="hidden"
              aria-label="Pilih foto makanan"
            />

            <Button
              type="button"
              variant="lime"
              loading={scanning}
              disabled={!isOnline}
              onClick={() => fileInputRef.current?.click()}
              className="w-full"
            >
              <Camera className="size-4" aria-hidden="true" />
              <span>{scanning ? "Membaca foto..." : "Scan foto"}</span>
            </Button>

            {!snapshot.aiStatus.hasKey && (
              <div className="flex items-center justify-between text-xs pt-0.5">
                <Link
                  href="/saya#gemini"
                  prefetch={false}
                  className="font-semibold text-paper/90 underline underline-offset-4 hover:text-paper"
                >
                  Atur kunci Gemini
                </Link>
                <Link
                  href="/panduan#gemini"
                  className="font-semibold text-paper/80 hover:text-paper"
                >
                  Cara ambil kunci →
                </Link>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Lazy-Loaded Edit Meal Modal */}
      {editingMeal && (
        <EditMealModal
          meal={editingMeal}
          editFood={editFood}
          setEditFood={setEditFood}
          editSlot={editSlot}
          setEditSlot={setEditSlot}
          editKcal={editKcal}
          setEditKcal={setEditKcal}
          editProtein={editProtein}
          setEditProtein={setEditProtein}
          editCarbs={editCarbs}
          setEditCarbs={setEditCarbs}
          editFat={editFat}
          setEditFat={setEditFat}
          editMult={editMult}
          onApplyMultiplier={applyEditMultiplier}
          onResetBase={() => setEditBase(null)}
          saving={editSaving}
          onSave={handleSaveEditMeal}
          onSaveFavorite={() => void handleSaveMealAsFavorite()}
          onDelete={() => void handleDeleteMeal(editingMeal)}
          onClose={() => setEditingMeal(null)}
        />
      )}
    </AppShell>
  )
}
