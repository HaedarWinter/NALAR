export type MealItem = {
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
}

export type MealMacros = {
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
}

export function calcMeal(items: MealItem[]): MealMacros {
  return items.reduce(
    (sum, item) => ({
      kcal: sum.kcal + item.kcal,
      proteinG: sum.proteinG + item.proteinG,
      carbsG: sum.carbsG + item.carbsG,
      fatG: sum.fatG + item.fatG,
    }),
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  )
}
