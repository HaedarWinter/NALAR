import {
  listOutbox,
  loadCachedBootstrap,
  removeOutboxItem,
  saveCachedBootstrap,
  type BootstrapSnapshot,
} from "./offline-db"

export async function flushOutbox(userId: string): Promise<number> {
  if (typeof navigator !== "undefined" && !navigator.onLine) return 0
  const queue = await listOutbox(userId)
  let synced = 0

  for (const item of queue) {
    try {
      let res: Response
      if (item.kind === "meal_create") {
        res = await fetch("/api/meals", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item.payload),
        })
      } else if (item.kind === "meal_update") {
        res = await fetch(`/api/meals/${encodeURIComponent(item.payload.mealId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slot: item.payload.slot, items: item.payload.items }),
        })
      } else if (item.kind === "meal_delete") {
        res = await fetch(`/api/meals/${encodeURIComponent(item.payload.mealId)}`, {
          method: "DELETE",
        })
      } else if (item.kind === "weighin_delete") {
        res = await fetch(`/api/weigh-ins/${encodeURIComponent(item.payload.weighInId)}`, {
          method: "DELETE",
        })
      } else {
        res = await fetch("/api/weigh-ins", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item.payload),
        })
      }

      if (res.ok || res.status === 404 || res.status === 409) {
        await removeOutboxItem(item.clientId)
        synced += 1
      } else if (res.status >= 400 && res.status < 500) {
        // Invalid client mutation rejected permanently; drop to unblock queue
        await removeOutboxItem(item.clientId)
      } else {
        break
      }
    } catch {
      break
    }
  }

  return synced
}

export async function syncBootstrap(userId?: string): Promise<{
  snapshot: BootstrapSnapshot | null
  fromCache: boolean
  pendingCount: number
}> {
  if (userId && (typeof navigator === "undefined" || navigator.onLine)) {
    await flushOutbox(userId)
  }

  try {
    const res = await fetch("/api/bootstrap", { cache: "no-store" })
    if (res.ok) {
      const snapshot = (await res.json()) as BootstrapSnapshot
      await saveCachedBootstrap(snapshot)
      const pending = await listOutbox(snapshot.user.id)
      return { snapshot, fromCache: false, pendingCount: pending.length }
    }
  } catch {
    // Fallback to IndexedDB when offline
  }

  if (userId) {
    const cached = await loadCachedBootstrap(userId)
    const pending = await listOutbox(userId)
    return { snapshot: cached, fromCache: true, pendingCount: pending.length }
  }

  return { snapshot: null, fromCache: true, pendingCount: 0 }
}
