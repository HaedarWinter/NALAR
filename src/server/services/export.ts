import { desc, eq } from "drizzle-orm"
import { db } from "../db"
import { meal, mealItem, weighIn } from "../db/schema"
import { formatExportCsv } from "./export-format"

export async function buildUserCsvExport(userId: string): Promise<string> {
  const [mealRows, weightRows] = await Promise.all([
    db
      .select({
        localDate: meal.localDate,
        slot: meal.slot,
        source: meal.source,
        food: mealItem.food,
        portionText: mealItem.portionText,
        grams: mealItem.grams,
        kcal: mealItem.kcal,
        proteinG: mealItem.proteinG,
        carbsG: mealItem.carbsG,
        fatG: mealItem.fatG,
        quantity: mealItem.quantity,
      })
      .from(meal)
      .innerJoin(mealItem, eq(mealItem.mealId, meal.id))
      .where(eq(meal.userId, userId))
      .orderBy(desc(meal.eatenAt)),
    db
      .select({
        localDate: weighIn.localDate,
        weightKg: weighIn.weightKg,
      })
      .from(weighIn)
      .where(eq(weighIn.userId, userId))
      .orderBy(desc(weighIn.localDate)),
  ])

  return formatExportCsv(mealRows, weightRows)
}
