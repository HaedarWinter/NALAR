import type { SlotSplit } from "@/domain/slots"
import type { WeightSuggestion } from "@/domain/trend"
import type { DayHistoryPoint, MealRecord } from "@/server/repos/meal"
import type { FavoriteItemData } from "@/server/db/schema"

export interface BootstrapSnapshot {
  user: { id: string; name: string; email: string }
  today: string
  profile: {
    heightCm: number
    startWeightKg: number
    birthDate: string
    sex: "male" | "female"
    activity: number
    surplusKcal: number
    timezone: string
    slotSplit: SlotSplit
  } | null
  target: {
    id: string
    effectiveDate: string
    kcal: number
    proteinG: number
    carbsG: number
    fatG: number
    source: string
    reason: string | null
  } | null
  todayMeals: {
    totalKcal: number
    totalProteinG: number
    totalCarbsG: number
    totalFatG: number
    meals: MealRecord[]
  }
  history30d: {
    days: DayHistoryPoint[]
    loggedDaysCount: number
    averageKcal: number | null
    mealsInRange: MealRecord[]
  }
  favorites: Array<{
    id: string
    name: string
    defaultSlot: string
    totalKcal: number
    items: FavoriteItemData[]
  }>
  recentFoods: Array<{
    id: string
    name: string
    portionText: string
    grams: number
    kcal: number
    proteinG: number
    carbsG: number
    fatG: number
    source: "history"
  }>
  weighInSummary: {
    weighIns: Array<{
      id: string
      clientId: string
      localDate: string
      weightKg: number
      recordedAt: string
    }>
    currentTargetKcal: number
    avgIntake7d: number | null
    loggedDays7d: number
    suggestion: WeightSuggestion
  }
  aiStatus: {
    hasKey: boolean
    keyLast4: string | null
    preferredModel: string
  }
  scansUsedToday: number
  scanLimit: number
}

export type OutboxMutation =
  | {
      clientId: string
      userId: string
      kind: "meal_create"
      payload: {
        clientId: string
        eatenAt: string
        timezone: string
        slot: string
        source: "manual" | "scan" | "favorite" | "photo"
        thumbnail?: string | null
        aiRaw?: { assumption?: string; model?: string } | null
        items: Array<{
          food: string
          portionText?: string
          grams?: number
          kcal: number
          proteinG: number
          carbsG: number
          fatG: number
          confidence?: "high" | "medium" | "low"
          quantity?: number
        }>
      }
      createdAt: number
    }
  | {
      clientId: string
      userId: string
      kind: "meal_update"
      payload: {
        mealId: string
        slot: string
        items: Array<{
          food: string
          portionText?: string
          grams?: number
          kcal: number
          proteinG: number
          carbsG: number
          fatG: number
          confidence?: "high" | "medium" | "low"
          quantity?: number
        }>
      }
      createdAt: number
    }
  | {
      clientId: string
      userId: string
      kind: "meal_delete"
      payload: { mealId: string }
      createdAt: number
    }
  | {
      clientId: string
      userId: string
      kind: "weighin_upsert"
      payload: {
        clientId: string
        localDate: string
        weightKg: number
      }
      createdAt: number
    }
  | {
      clientId: string
      userId: string
      kind: "weighin_delete"
      payload: { weighInId: string }
      createdAt: number
    }

const DB_NAME = "nalar-offline-db"
const DB_VERSION = 1
const KV_STORE = "kv"
const OUTBOX_STORE = "outbox"
const DRAFT_KEY = "nalar-pending-draft"

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null)
  }
  return new Promise((resolve) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(KV_STORE)) {
        db.createObjectStore(KV_STORE)
      }
      if (!db.objectStoreNames.contains(OUTBOX_STORE)) {
        db.createObjectStore(OUTBOX_STORE, { keyPath: "clientId" })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => resolve(null)
  })
}

export async function saveCachedBootstrap(snapshot: BootstrapSnapshot): Promise<void> {
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    const tx = db.transaction(KV_STORE, "readwrite")
    tx.objectStore(KV_STORE).put(snapshot, `bootstrap:${snapshot.user.id}`)
    tx.oncomplete = () => resolve()
    tx.onerror = () => resolve()
  })
}

export async function loadCachedBootstrap(userId: string): Promise<BootstrapSnapshot | null> {
  const db = await openDb()
  if (!db) return null
  return new Promise((resolve) => {
    const tx = db.transaction(KV_STORE, "readonly")
    const req = tx.objectStore(KV_STORE).get(`bootstrap:${userId}`)
    req.onsuccess = () => resolve((req.result as BootstrapSnapshot) ?? null)
    req.onerror = () => resolve(null)
  })
}

export type NewOutboxMutation =
  | {
      clientId: string
      userId: string
      kind: "meal_create"
      payload: Extract<OutboxMutation, { kind: "meal_create" }>["payload"]
    }
  | {
      clientId: string
      userId: string
      kind: "meal_update"
      payload: Extract<OutboxMutation, { kind: "meal_update" }>["payload"]
    }
  | {
      clientId: string
      userId: string
      kind: "meal_delete"
      payload: Extract<OutboxMutation, { kind: "meal_delete" }>["payload"]
    }
  | {
      clientId: string
      userId: string
      kind: "weighin_upsert"
      payload: Extract<OutboxMutation, { kind: "weighin_upsert" }>["payload"]
    }
  | {
      clientId: string
      userId: string
      kind: "weighin_delete"
      payload: Extract<OutboxMutation, { kind: "weighin_delete" }>["payload"]
    }

export const OUTBOX_CHANGED_EVENT = "nalar-outbox-changed"

function notifyOutboxChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(OUTBOX_CHANGED_EVENT))
  }
}

export async function enqueueOutbox(mutation: NewOutboxMutation): Promise<void> {
  const db = await openDb()
  if (!db) return
  const record: OutboxMutation = { ...mutation, createdAt: Date.now() }
  await new Promise<void>((resolve) => {
    const tx = db.transaction(OUTBOX_STORE, "readwrite")
    tx.objectStore(OUTBOX_STORE).put(record)
    tx.oncomplete = () => resolve()
    tx.onerror = () => resolve()
  })
  notifyOutboxChanged()
}

export async function listOutbox(userId: string): Promise<OutboxMutation[]> {
  const db = await openDb()
  if (!db) return []
  return new Promise((resolve) => {
    const tx = db.transaction(OUTBOX_STORE, "readonly")
    const req = tx.objectStore(OUTBOX_STORE).getAll()
    req.onsuccess = () => {
      const all = (req.result as OutboxMutation[]) ?? []
      resolve(
        all
          .filter((item) => item.userId === userId)
          .sort((a, b) => a.createdAt - b.createdAt)
      )
    }
    req.onerror = () => resolve([])
  })
}

export async function removeOutboxItem(clientId: string): Promise<void> {
  const db = await openDb()
  if (!db) return
  await new Promise<void>((resolve) => {
    const tx = db.transaction(OUTBOX_STORE, "readwrite")
    tx.objectStore(OUTBOX_STORE).delete(clientId)
    tx.oncomplete = () => resolve()
    tx.onerror = () => resolve()
  })
  notifyOutboxChanged()
}

export async function clearUserOfflineData(userId: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.serviceWorker?.controller) {
    navigator.serviceWorker.controller.postMessage({ type: "CLEAR_USER_CACHE" })
  }
  const db = await openDb()
  if (!db) return
  const pending = await listOutbox(userId)
  await new Promise<void>((resolve) => {
    const tx = db.transaction([KV_STORE, OUTBOX_STORE], "readwrite")
    tx.objectStore(KV_STORE).delete(`bootstrap:${userId}`)
    for (const item of pending) {
      tx.objectStore(OUTBOX_STORE).delete(item.clientId)
    }
    tx.oncomplete = () => resolve()
    tx.onerror = () => resolve()
  })
  notifyOutboxChanged()
}

export interface StoredScanDraft {
  slot: string
  assumption: string
  model: string
  thumbnail: string | null
  items: Array<{
    name: string
    portionText: string
    grams: number
    kcal: number
    proteinG: number
    carbsG: number
    fatG: number
    confidence: "high" | "medium" | "low"
  }>
}

export function savePendingDraft(draft: StoredScanDraft | null): void {
  if (typeof window === "undefined") return
  if (!draft) {
    window.sessionStorage.removeItem(DRAFT_KEY)
    return
  }
  window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
}

export function loadPendingDraft(): StoredScanDraft | null {
  if (typeof window === "undefined") return null
  const raw = window.sessionStorage.getItem(DRAFT_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as StoredScanDraft
  } catch {
    return null
  }
}

const DIRTY_BOOTSTRAP_KEY = "nalar-bootstrap-dirty"

export function markBootstrapDirty(): void {
  if (typeof window === "undefined") return
  try {
    window.sessionStorage.setItem(DIRTY_BOOTSTRAP_KEY, "1")
  } catch {
    // ignore storage errors
  }
}

export function consumeBootstrapDirty(): boolean {
  if (typeof window === "undefined") return false
  try {
    const val = window.sessionStorage.getItem(DIRTY_BOOTSTRAP_KEY)
    if (val === "1") {
      window.sessionStorage.removeItem(DIRTY_BOOTSTRAP_KEY)
      return true
    }
    return false
  } catch {
    return false
  }
}
