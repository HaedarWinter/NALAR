import { describe, expect, it } from "vitest"
import { createFoodIndex, searchFoods, scaleNutritionByGrams } from "./food-search"
import { INDONESIAN_FOOD_CATALOG } from "../lib/food-catalog"

describe("local food search (<100ms offline benchmark)", () => {
  it("memuat minimal 60 makanan Indonesia dan mencari di bawah 100ms", () => {
    expect(INDONESIAN_FOOD_CATALOG.length).toBeGreaterThanOrEqual(60)
    const index = createFoodIndex(INDONESIAN_FOOD_CATALOG)

    const t0 = performance.now()
    for (let i = 0; i < 50; i++) {
      searchFoods(index, "dada ayam")
    }
    const elapsedPerQuery = (performance.now() - t0) / 50

    expect(elapsedPerQuery).toBeLessThan(100)
    const hits = searchFoods(index, "dada ayam")
    expect(hits.length).toBeGreaterThan(0)
    expect(hits[0].name.toLowerCase()).toContain("ayam")
  })

  it("memprioritaskan Favorite dan riwayat pengguna di atas kamus umum", () => {
    const favorites = [
      {
        id: "fav-1",
        name: "Nasi Padang Komplit Bulking",
        portionText: "1 bungkus (450g)",
        grams: 450,
        kcal: 820,
        proteinG: 36,
        carbsG: 98,
        fatG: 30,
        source: "favorite" as const,
      },
    ]
    const index = createFoodIndex([...favorites, ...INDONESIAN_FOOD_CATALOG])
    const hits = searchFoods(index, "nasi")

    expect(hits[0].id).toBe("fav-1")
  })

  it("menskalakan kalori dan makro secara proporsional berdasarkan gram", () => {
    const scaled = scaleNutritionByGrams(
      { kcal: 165, proteinG: 31, carbsG: 0, fatG: 3.6, grams: 100 },
      150
    )
    expect(scaled.kcal).toBe(248)
    expect(scaled.proteinG).toBe(47)
    expect(scaled.fatG).toBe(5)
  })
})
