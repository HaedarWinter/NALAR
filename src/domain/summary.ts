interface MealItem {
  food: string
  kcal: number
  quantity: number
}

interface Target {
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
}

interface NutritionSummary {
  eaten: Target
  remaining: Target
}

export function summarize(items: MealItem[], target: Target): NutritionSummary {
  const eaten = items.reduce(
    (sum, item) => ({
      kcal: sum.kcal + item.kcal * item.quantity,
      proteinG: sum.proteinG,
      carbsG: sum.carbsG,
      fatG: sum.fatG,
    }),
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  )

  return {
    eaten,
    remaining: {
      kcal: target.kcal - eaten.kcal,
      proteinG: target.proteinG - eaten.proteinG,
      carbsG: target.carbsG - eaten.carbsG,
      fatG: target.fatG - eaten.fatG,
    },
  }
}

type SlotProportions = Record<"breakfast" | "lunch" | "dinner" | "snack", number>
type SlotAllocation = Record<"breakfast" | "lunch" | "dinner" | "snack", number>

export function splitSlots(kcalTotal: number, proportions: SlotProportions): SlotAllocation {
  const slots = Object.keys(proportions) as (keyof SlotProportions)[]
  const totalProp = slots.reduce((sum, slot) => sum + proportions[slot], 0)

  if (Math.abs(totalProp - 1) > 0.0001) throw new Error("Proporsi tidak sama dengan 1")
  if (slots.some((slot) => proportions[slot] < 0 || proportions[slot] > 1))
    throw new Error("Proporsi tidak valid")

  const result: SlotAllocation = {
    breakfast: 0,
    lunch: 0,
    dinner: 0,
    snack: 0,
  }

  let allocated = 0
  slots.forEach((slot) => {
    const val = Math.floor(kcalTotal * proportions[slot])
    result[slot] = val
    allocated += val
  })

  const remainder = kcalTotal - allocated
  result.dinner += remainder

  return result
}
