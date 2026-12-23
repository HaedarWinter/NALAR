import { db } from "../db"
import { meal, mealItem } from "../db/schema"
import { eq, and, sql } from "drizzle-orm"

function localDate(date: Date, timezone: string): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: timezone,
  })
  return formatter.format(date)
}

type CreateMealInput = {
  clientId: string
  eatenAt: Date
  timezone: string
  slot: "breakfast" | "lunch" | "dinner" | "snack"
  source: "manual" | "photo"
  items: Array<{
    food: string
    kcal: number
    proteinG: number
    carbsG: number
    fatG: number
    quantity?: string
  }>
}

export async function createMeal(
  userId: string,
  input: CreateMealInput
): Promise<{ mealId: string; isNew: boolean }> {
  // Check idempotency
  const existing = await db
    .select({ id: meal.id })
    .from(meal)
    .where(and(eq(meal.userId, userId), eq(meal.clientId, input.clientId)))
    .limit(1)

  if (existing.length > 0) {
    return { mealId: existing[0].id, isNew: false }
  }

  // Insert meal
  const [newMeal] = await db
    .insert(meal)
    .values({
      userId,
      clientId: input.clientId,
      eatenAt: input.eatenAt,
      timezone: input.timezone,
      slot: input.slot,
      source: input.source,
    })
    .returning({ id: meal.id })

  // Insert items
  await db.insert(mealItem).values(
    input.items.map((item) => ({
      mealId: newMeal.id,
      food: item.food,
      kcal: item.kcal,
      proteinG: item.proteinG,
      carbsG: item.carbsG,
      fatG: item.fatG,
      quantity: item.quantity ? parseInt(item.quantity, 10) : 1,
    }))
  )

  return { mealId: newMeal.id, isNew: true }
}

export async function getMealByDate(
  userId: string,
  dateYYYYMMDD: string
): Promise<{
  totalKcal: number
  totalProteinG: number
  totalCarbsG: number
  totalFatG: number
  meals: Array<{
    id: string
    slot: string
    eatenAt: Date
    items: Array<{
      food: string
      kcal: number
      proteinG: number
      carbsG: number
      fatG: number
      quantity: number
    }>
  }>
}> {
  // Get all meals for user on given date
  const rows = await db
    .select({
      mealId: meal.id,
      slot: meal.slot,
      eatenAt: meal.eatenAt,
      timezone: meal.timezone,
      food: mealItem.food,
      kcal: mealItem.kcal,
      proteinG: mealItem.proteinG,
      carbsG: mealItem.carbsG,
      fatG: mealItem.fatG,
      quantity: mealItem.quantity,
    })
    .from(meal)
    .innerJoin(mealItem, eq(mealItem.mealId, meal.id))
    .where(eq(meal.userId, userId))

  // Filter by local date
  const filtered = rows.filter((row) => {
    const tz = row.timezone ?? "UTC"
    return localDate(row.eatenAt, tz) === dateYYYYMMDD
  })

  // Group by meal
  const mealMap = new Map<
    string,
    {
      id: string
      slot: string
      eatenAt: Date
      items: Array<{
        food: string
        kcal: number
        proteinG: number
        carbsG: number
        fatG: number
        quantity: number
      }>
    }
  >()

  let totalKcal = 0
  let totalProteinG = 0
  let totalCarbsG = 0
  let totalFatG = 0

  for (const row of filtered) {
    if (!mealMap.has(row.mealId)) {
      mealMap.set(row.mealId, {
        id: row.mealId,
        slot: row.slot,
        eatenAt: row.eatenAt,
        items: [],
      })
    }
    const m = mealMap.get(row.mealId)!
    m.items.push({
      food: row.food,
      kcal: row.kcal,
      proteinG: row.proteinG,
      carbsG: row.carbsG,
      fatG: row.fatG,
      quantity: row.quantity,
    })
    totalKcal += row.kcal
    totalProteinG += row.proteinG
    totalCarbsG += row.carbsG
    totalFatG += row.fatG
  }

  return {
    totalKcal,
    totalProteinG,
    totalCarbsG,
    totalFatG,
    meals: Array.from(mealMap.values()),
  }
}
