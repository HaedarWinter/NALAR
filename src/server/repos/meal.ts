import { randomUUID } from "node:crypto"
import { and, desc, eq, gte, lte, or, isNull } from "drizzle-orm"
import { normalizeSlot, type SlotKey } from "../../domain/slots"
import { localDate } from "../../domain/time"
import { validateThumbnailDataUrl } from "../ai/ai"
import { db } from "../db"
import { meal, mealItem } from "../db/schema"

export interface CreateMealItemInput {
  food: string
  portionText?: string
  grams?: number
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
  confidence?: "high" | "medium" | "low"
  quantity?: number | string
}

export interface CreateMealInput {
  clientId: string
  eatenAt: Date
  timezone: string
  slot: string
  source: "manual" | "photo" | "scan" | "favorite"
  thumbnail?: string | null
  aiRaw?: { assumption?: string; model?: string } | null
  items: CreateMealItemInput[]
}

export interface MealItemRecord {
  id: string
  food: string
  portionText: string
  grams: number
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
  confidence: "high" | "medium" | "low"
  quantity: number
}

export interface MealRecord {
  id: string
  clientId: string | null
  slot: SlotKey
  source: string
  localDate: string
  eatenAt: string
  thumbnail: string | null
  items: MealItemRecord[]
}

function mapMealItemsToRows(mealId: string, items: CreateMealItemInput[]) {
  return items.map((item) => {
    const qty =
      typeof item.quantity === "string"
        ? Math.max(1, parseInt(item.quantity, 10) || 1)
        : Math.max(1, Math.round(item.quantity ?? 1))
    return {
      mealId,
      food: item.food,
      portionText: item.portionText ?? "1 porsi",
      grams: String(item.grams ?? 100),
      kcal: Math.round(item.kcal),
      proteinG: Math.round(item.proteinG),
      carbsG: Math.round(item.carbsG),
      fatG: Math.round(item.fatG),
      confidence: item.confidence ?? "high",
      quantity: qty,
    }
  })
}

export async function createMeal(
  userId: string,
  input: CreateMealInput
): Promise<{ mealId: string; isNew: boolean }> {
  if (!userId) throw new Error("Unauthorized")

  const existing = await db
    .select({ id: meal.id })
    .from(meal)
    .where(and(eq(meal.userId, userId), eq(meal.clientId, input.clientId)))
    .limit(1)

  if (existing.length > 0) {
    return { mealId: existing[0].id, isNew: false }
  }

  const safeSlot = normalizeSlot(input.slot)
  const day = localDate(input.eatenAt, input.timezone)
  const safeThumb = validateThumbnailDataUrl(input.thumbnail)
  const mealId = randomUUID()

  await db.batch([
    db.insert(meal).values({
      id: mealId,
      userId,
      clientId: input.clientId,
      eatenAt: input.eatenAt,
      localDate: day,
      timezone: input.timezone,
      slot: safeSlot,
      source: input.source,
      thumbnail: safeThumb,
      aiRaw: input.aiRaw ?? null,
    }),
    db.insert(mealItem).values(mapMealItemsToRows(mealId, input.items)),
  ])

  return { mealId, isNew: true }
}

export async function updateMeal(
  userId: string,
  mealId: string,
  input: { slot?: string; items?: CreateMealItemInput[] }
): Promise<boolean> {
  if (!userId) throw new Error("Unauthorized")

  const existing = await db
    .select({ id: meal.id })
    .from(meal)
    .where(and(eq(meal.userId, userId), or(eq(meal.id, mealId), eq(meal.clientId, mealId))))
    .limit(1)

  if (existing.length === 0) return false
  const targetId = existing[0].id
  const mealPatch = {
    ...(input.slot ? { slot: normalizeSlot(input.slot) } : {}),
    updatedAt: new Date(),
  }

  if (input.items && input.items.length > 0) {
    await db.batch([
      db.update(meal).set(mealPatch).where(eq(meal.id, targetId)),
      db.delete(mealItem).where(eq(mealItem.mealId, targetId)),
      db.insert(mealItem).values(mapMealItemsToRows(targetId, input.items)),
    ])
  } else {
    await db.update(meal).set(mealPatch).where(eq(meal.id, targetId))
  }

  return true
}

export async function getMealByDate(
  userId: string,
  dateYYYYMMDD: string
): Promise<{
  totalKcal: number
  totalProteinG: number
  totalCarbsG: number
  totalFatG: number
  meals: MealRecord[]
}> {
  const rows = await db
    .select({
      mealId: meal.id,
      clientId: meal.clientId,
      slot: meal.slot,
      source: meal.source,
      eatenAt: meal.eatenAt,
      localDate: meal.localDate,
      timezone: meal.timezone,
      thumbnail: meal.thumbnail,
      itemId: mealItem.id,
      food: mealItem.food,
      portionText: mealItem.portionText,
      grams: mealItem.grams,
      kcal: mealItem.kcal,
      proteinG: mealItem.proteinG,
      carbsG: mealItem.carbsG,
      fatG: mealItem.fatG,
      confidence: mealItem.confidence,
      quantity: mealItem.quantity,
    })
    .from(meal)
    .innerJoin(mealItem, eq(mealItem.mealId, meal.id))
    .where(
      and(
        eq(meal.userId, userId),
        or(eq(meal.localDate, dateYYYYMMDD), isNull(meal.localDate))
      )
    )
    .orderBy(meal.eatenAt)

  const filtered = rows.filter((row) => {
    const computedDate = row.localDate ?? localDate(row.eatenAt, row.timezone ?? "UTC")
    return computedDate === dateYYYYMMDD
  })

  const mealMap = new Map<string, MealRecord>()
  let totalKcal = 0
  let totalProteinG = 0
  let totalCarbsG = 0
  let totalFatG = 0

  for (const row of filtered) {
    if (!mealMap.has(row.mealId)) {
      mealMap.set(row.mealId, {
        id: row.mealId,
        clientId: row.clientId,
        slot: normalizeSlot(row.slot),
        source: row.source,
        localDate: row.localDate ?? localDate(row.eatenAt, row.timezone ?? "UTC"),
        eatenAt: row.eatenAt.toISOString(),
        thumbnail: row.thumbnail ?? null,
        items: [],
      })
    }
    const m = mealMap.get(row.mealId)!
    m.items.push({
      id: row.itemId,
      food: row.food,
      portionText: row.portionText,
      grams: Number(row.grams),
      kcal: row.kcal,
      proteinG: row.proteinG,
      carbsG: row.carbsG,
      fatG: row.fatG,
      confidence: (row.confidence as "high" | "medium" | "low") ?? "high",
      quantity: row.quantity,
    })
    const qty = row.quantity || 1
    totalKcal += row.kcal * qty
    totalProteinG += row.proteinG * qty
    totalCarbsG += row.carbsG * qty
    totalFatG += row.fatG * qty
  }

  return {
    totalKcal,
    totalProteinG,
    totalCarbsG,
    totalFatG,
    meals: Array.from(mealMap.values()),
  }
}

export async function deleteMeal(userId: string, mealId: string): Promise<boolean> {
  if (!userId) throw new Error("Unauthorized")
  const deleted = await db
    .delete(meal)
    .where(and(eq(meal.userId, userId), or(eq(meal.id, mealId), eq(meal.clientId, mealId))))
    .returning({ id: meal.id })
  return deleted.length > 0
}

function addDaysUtc(yyyyMmDd: string, offsetDays: number): string {
  const [y, m, d] = yyyyMmDd.split("-").map(Number)
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + offsetDays))
  return dt.toISOString().slice(0, 10)
}

export interface DayHistoryPoint {
  date: string
  hasEntries: boolean
  totalKcal: number | null
  proteinG: number
  carbsG: number
  fatG: number
  mealCount: number
}

export async function getDailyHistory(
  userId: string,
  days: number,
  today: string
): Promise<{
  days: DayHistoryPoint[]
  loggedDaysCount: number
  averageKcal: number | null
  mealsInRange: MealRecord[]
}> {
  const startDate = addDaysUtc(today, -(days - 1))
  const rows = await db
    .select({
      mealId: meal.id,
      clientId: meal.clientId,
      slot: meal.slot,
      source: meal.source,
      eatenAt: meal.eatenAt,
      localDate: meal.localDate,
      timezone: meal.timezone,
      thumbnail: meal.thumbnail,
      itemId: mealItem.id,
      food: mealItem.food,
      portionText: mealItem.portionText,
      grams: mealItem.grams,
      kcal: mealItem.kcal,
      proteinG: mealItem.proteinG,
      carbsG: mealItem.carbsG,
      fatG: mealItem.fatG,
      confidence: mealItem.confidence,
      quantity: mealItem.quantity,
    })
    .from(meal)
    .innerJoin(mealItem, eq(mealItem.mealId, meal.id))
    .where(
      and(
        eq(meal.userId, userId),
        or(
          and(gte(meal.localDate, startDate), lte(meal.localDate, today)),
          isNull(meal.localDate)
        )
      )
    )
    .orderBy(desc(meal.eatenAt))

  const byDate = new Map<
    string,
    { kcal: number; proteinG: number; carbsG: number; fatG: number; mealIds: Set<string> }
  >()
  const mealMap = new Map<string, MealRecord>()

  for (const row of rows) {
    const day = row.localDate ?? localDate(row.eatenAt, row.timezone ?? "UTC")
    if (day < startDate || day > today) continue

    if (!byDate.has(day)) {
      byDate.set(day, { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0, mealIds: new Set() })
    }
    const bucket = byDate.get(day)!
    const qty = row.quantity || 1
    bucket.kcal += row.kcal * qty
    bucket.proteinG += row.proteinG * qty
    bucket.carbsG += row.carbsG * qty
    bucket.fatG += row.fatG * qty
    bucket.mealIds.add(row.mealId)

    if (!mealMap.has(row.mealId)) {
      mealMap.set(row.mealId, {
        id: row.mealId,
        clientId: row.clientId,
        slot: normalizeSlot(row.slot),
        source: row.source,
        localDate: day,
        eatenAt: row.eatenAt.toISOString(),
        thumbnail: row.thumbnail ?? null,
        items: [],
      })
    }
    mealMap.get(row.mealId)!.items.push({
      id: row.itemId,
      food: row.food,
      portionText: row.portionText,
      grams: Number(row.grams),
      kcal: row.kcal,
      proteinG: row.proteinG,
      carbsG: row.carbsG,
      fatG: row.fatG,
      confidence: (row.confidence as "high" | "medium" | "low") ?? "high",
      quantity: qty,
    })
  }

  const points: DayHistoryPoint[] = []
  let sumKcalLogged = 0
  let loggedDaysCount = 0

  for (let i = 0; i < days; i++) {
    const d = addDaysUtc(startDate, i)
    const entry = byDate.get(d)
    if (entry && entry.mealIds.size > 0) {
      loggedDaysCount += 1
      sumKcalLogged += entry.kcal
      points.push({
        date: d,
        hasEntries: true,
        totalKcal: entry.kcal,
        proteinG: entry.proteinG,
        carbsG: entry.carbsG,
        fatG: entry.fatG,
        mealCount: entry.mealIds.size,
      })
    } else {
      points.push({
        date: d,
        hasEntries: false,
        totalKcal: null,
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
        mealCount: 0,
      })
    }
  }

  return {
    days: points,
    loggedDaysCount,
    averageKcal: loggedDaysCount > 0 ? Math.round(sumKcalLogged / loggedDaysCount) : null,
    mealsInRange: Array.from(mealMap.values()),
  }
}

export async function getRecentDistinctFoods(userId: string) {
  const rows = await db
    .select({
      food: mealItem.food,
      portionText: mealItem.portionText,
      grams: mealItem.grams,
      kcal: mealItem.kcal,
      proteinG: mealItem.proteinG,
      carbsG: mealItem.carbsG,
      fatG: mealItem.fatG,
    })
    .from(mealItem)
    .innerJoin(meal, eq(meal.id, mealItem.mealId))
    .where(eq(meal.userId, userId))
    .orderBy(desc(meal.eatenAt))
    .limit(60)

  const seen = new Set<string>()
  const result = []
  for (const r of rows) {
    const key = r.food.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push({
      id: `hist-${key.replace(/[^a-z0-9]+/g, "-")}`,
      name: r.food,
      portionText: r.portionText,
      grams: Number(r.grams) || 100,
      kcal: r.kcal,
      proteinG: r.proteinG,
      carbsG: r.carbsG,
      fatG: r.fatG,
      source: "history" as const,
    })
  }
  return result
}
