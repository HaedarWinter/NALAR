import { describe, expect, it } from "vitest"
import { calcMeal } from "./meal"

describe("calcMeal", () => {
  it("sums macros from meal items", () => {
    const items = [
      { kcal: 100, proteinG: 10, carbsG: 15, fatG: 3 },
      { kcal: 200, proteinG: 20, carbsG: 30, fatG: 6 },
    ]
    expect(calcMeal(items)).toEqual({ kcal: 300, proteinG: 30, carbsG: 45, fatG: 9 })
  })

  it("handles empty items", () => {
    expect(calcMeal([])).toEqual({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 })
  })

  it("handles single item", () => {
    const items = [{ kcal: 150, proteinG: 25, carbsG: 20, fatG: 5 }]
    expect(calcMeal(items)).toEqual({ kcal: 150, proteinG: 25, carbsG: 20, fatG: 5 })
  })
})
