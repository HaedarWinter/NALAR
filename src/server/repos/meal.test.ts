import { describe, expect, it, beforeAll, afterAll } from "vitest"
import { createMeal, getMealByDate } from "./meal"
import { db } from "../db"
import { user, meal as mealTable } from "../db/schema"
import { eq } from "drizzle-orm"

let testUserId: string

beforeAll(async () => {
  testUserId = `test-user-${Date.now()}`
  await db
    .insert(user)
    .values({
      id: testUserId,
      email: `test-${Date.now()}@example.com`,
      emailVerified: true,
      name: "Test User",
      inviteCode: "",
    })
    .onConflictDoNothing()
})

afterAll(async () => {
  // Cleanup: delete meals, then user
  await db.delete(mealTable).where(eq(mealTable.userId, testUserId))
  await db.delete(user).where(eq(user.id, testUserId))
})

describe("meal repo", { timeout: 20000 }, () => {
  it("createMeal inserts meal with items", async () => {
    const result = await createMeal(testUserId, {
      clientId: `client-${Date.now()}`,
      eatenAt: new Date("2026-12-23T08:00:00Z"),
      timezone: "Asia/Jakarta",
      slot: "breakfast",
      source: "manual",
      items: [{ food: "Nasi goreng", kcal: 400, proteinG: 12, carbsG: 60, fatG: 10 }],
    })
    expect(result.mealId).toBeTruthy()
    expect(result.isNew).toBe(true)
  })

  it("createMeal returns existing meal if clientId duplicate", async () => {
    const clientId = `client-${Date.now()}`
    const input = {
      clientId,
      eatenAt: new Date("2026-12-23T08:00:00Z"),
      timezone: "Asia/Jakarta",
      slot: "breakfast" as const,
      source: "manual" as const,
      items: [{ food: "Roti bakar", kcal: 250, proteinG: 8, carbsG: 30, fatG: 5 }],
    }
    const first = await createMeal(testUserId, input)
    const second = await createMeal(testUserId, input)
    expect(second.mealId).toBe(first.mealId)
    expect(second.isNew).toBe(false)
  })

  it("getMealByDate aggregates kcal and macros", async () => {
    const date = "2026-12-23"
    const clientId = `client-agg-${Date.now()}`
    await createMeal(testUserId, {
      clientId,
      eatenAt: new Date("2026-12-23T08:00:00Z"),
      timezone: "Asia/Jakarta",
      slot: "breakfast",
      source: "manual",
      items: [
        { food: "Telur", kcal: 150, proteinG: 12, carbsG: 1, fatG: 11 },
        { food: "Roti", kcal: 100, proteinG: 3, carbsG: 20, fatG: 1 },
      ],
    })
    const result = await getMealByDate(testUserId, date)
    expect(result.totalKcal).toBeGreaterThanOrEqual(250)
    expect(result.totalProteinG).toBeGreaterThanOrEqual(15)
  })

  it("deleteMeal removes entry by either server id or offline clientId", async () => {
    const { deleteMeal } = await import("./meal")
    const clientId = `client-del-${Date.now()}`
    const created = await createMeal(testUserId, {
      clientId,
      eatenAt: new Date("2026-12-23T12:00:00Z"),
      timezone: "Asia/Jakarta",
      slot: "makan_siang",
      source: "manual",
      items: [{ food: "Tempe", kcal: 180, proteinG: 13, carbsG: 10, fatG: 11 }],
    })
    expect(created.mealId).toBeTruthy()
    expect(await deleteMeal("other-user", clientId)).toBe(false)
    expect(await deleteMeal(testUserId, clientId)).toBe(true)
  })

  it("updateMeal edits slot and items scoped strictly to owning userId", async () => {
    const { updateMeal } = await import("./meal")
    const clientId = `client-upd-${Date.now()}`
    const created = await createMeal(testUserId, {
      clientId,
      eatenAt: new Date("2026-12-23T07:00:00Z"),
      timezone: "Asia/Jakarta",
      slot: "sarapan",
      source: "manual",
      items: [{ food: "Nasi Putih", portionText: "1 porsi", grams: 150, kcal: 195, proteinG: 4, carbsG: 43, fatG: 0 }],
    })

    expect(
      await updateMeal("other-user", created.mealId, {
        slot: "makan_siang",
        items: [{ food: "Diubah", kcal: 100, proteinG: 5, carbsG: 10, fatG: 1 }],
      })
    ).toBe(false)

    expect(
      await updateMeal(testUserId, created.mealId, {
        slot: "makan_siang",
        items: [{ food: "Nasi Goreng", portionText: "1 porsi", grams: 250, kcal: 420, proteinG: 15, carbsG: 52, fatG: 15 }],
      })
    ).toBe(true)

    const loaded = await getMealByDate(testUserId, "2026-12-23")
    const updated = loaded.meals.find((m) => m.id === created.mealId)
    expect(updated?.slot).toBe("makan_siang")
    expect(updated?.items[0]?.food).toBe("Nasi Goreng")
    expect(updated?.items[0]?.kcal).toBe(420)
  })
})
