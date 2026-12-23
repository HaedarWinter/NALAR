import { describe, expect, it } from "vitest"

import { summarize, splitSlots } from "./summary"

interface MealItem {
  food: string
  kcal: number
  quantity: number
}

describe("summary", () => {
  it("summarize: hitung total dan sisa dari target", () => {
    const items: MealItem[] = [
      { food: "Nasi", kcal: 1200, quantity: 1 },
      { food: "Ayam", kcal: 900, quantity: 1 },
    ]
    const target = { kcal: 2690, proteinG: 99, carbsG: 405, fatG: 75 }
    const result = summarize(items, target)
    expect(result.eaten).toEqual({ kcal: 2100, proteinG: 0, carbsG: 0, fatG: 0 })
    expect(result.remaining.kcal).toBeCloseTo(590, 0)
  })

  it("summarize: jika melebihi target, remaining negatif", () => {
    const items: MealItem[] = [{ food: "Banyak", kcal: 3000, quantity: 1 }]
    const target = { kcal: 2690, proteinG: 99, carbsG: 405, fatG: 75 }
    const result = summarize(items, target)
    expect(result.remaining.kcal).toBeCloseTo(-310, 0)
  })

  it("summarize: kalori 0 jika tidak ada item", () => {
    const items: MealItem[] = []
    const target = { kcal: 2690, proteinG: 99, carbsG: 405, fatG: 75 }
    const result = summarize(items, target)
    expect(result.eaten.kcal).toBe(0)
    expect(result.remaining.kcal).toBe(2690)
  })
})

describe("splitSlots", () => {
  it("splitSlots: default split menghasilkan total sama dengan kcal", () => {
    const split = splitSlots(2690, {
      breakfast: 0.25,
      lunch: 0.35,
      dinner: 0.30,
      snack: 0.10,
    })
    const total = split.breakfast + split.lunch + split.dinner + split.snack
    expect(total).toBe(2690)
  })

  it("splitSlots: split 90 kkal", () => {
    const split = splitSlots(90, {
      breakfast: 0.3,
      lunch: 0.4,
      dinner: 0.2,
      snack: 0.1,
    })
    expect(split.breakfast).toBe(27)
    expect(split.lunch).toBe(36)
    expect(split.dinner).toBe(18)
    expect(split.snack).toBe(9)
  })

  it("splitSlots: sisa pembulatan masuk ke makan malam", () => {
    const split = splitSlots(100, {
      breakfast: 0.33,
      lunch: 0.33,
      dinner: 0.33,
      snack: 0.01,
    })
    const total = split.breakfast + split.lunch + split.dinner + split.snack
    expect(total).toBe(100)
  })

  it("splitSlots: error jika total proporsi tidak 1", () => {
    expect(() => {
      splitSlots(100, { breakfast: 0.5, lunch: 0.5, dinner: 0.1, snack: 0 })
    }).toThrow("Proporsi tidak sama dengan 1")
  })

  it("splitSlots: error jika proporsi negatif", () => {
    expect(() => {
      splitSlots(100, { breakfast: -0.1, lunch: 1.1, dinner: 0, snack: 0 })
    }).toThrow("Proporsi tidak valid")
  })
})
