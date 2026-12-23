import { describe, expect, it, beforeAll, afterAll } from "vitest"
import { createMeal, getMealByDate } from "./meal"
import { db } from "../db"
import { user, meal as mealTable, mealItem } from "../db/schema"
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

describe("meal repo", () => {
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
})
