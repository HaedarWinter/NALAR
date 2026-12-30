import { afterAll, describe, expect, it } from "vitest"
import { eq } from "drizzle-orm"
import { db } from "../db"
import { meal, weighIn, user } from "../db/schema"
import { DEMO_ACCOUNT_EMAIL } from "../demo-policy"
import { getDailyHistory } from "../repos/meal"
import { getWeighInSummary } from "../repos/weigh-in"
import { ensureDemoAccountSeeded, resetDemoAccount } from "./demo-seed"

describe("Demo Account auto-seed & reset", { timeout: 25000 }, () => {
  let demoUserId = ""

  afterAll(async () => {
    // Restore clean baseline after tests
    if (demoUserId) {
      await resetDemoAccount(demoUserId)
    }
  })

  it("auto-seeds idempotent 14-day Indonesian meals, favorites, and weigh-ins", async () => {
    const seeded = await ensureDemoAccountSeeded()
    demoUserId = seeded.userId
    expect(seeded.email).toBe(DEMO_ACCOUNT_EMAIL)

    const today = "2026-12-30"
    await resetDemoAccount(seeded.userId, today)

    const [history, weightSummary, row] = await Promise.all([
      getDailyHistory(seeded.userId, 14, today),
      getWeighInSummary(seeded.userId, today),
      db.query.user.findFirst({ where: eq(user.id, seeded.userId) }),
    ])

    expect(row?.inviteVerified).toBe(true)
    expect(history.loggedDaysCount).toBeGreaterThanOrEqual(10)
    expect(weightSummary.weighIns.length).toBeGreaterThanOrEqual(6)
    expect(weightSummary.suggestion.currentAvgKg).not.toBeNull()
    expect(weightSummary.suggestion.previousAvgKg).not.toBeNull()

    // Running ensureDemoAccountSeeded again does not duplicate rows
    const beforeMeals = await db.select().from(meal).where(eq(meal.userId, seeded.userId))
    await ensureDemoAccountSeeded(today)
    const afterMeals = await db.select().from(meal).where(eq(meal.userId, seeded.userId))
    expect(afterMeals.length).toBe(beforeMeals.length)

    // Deleting a weigh-in then resetting restores baseline weigh-ins
    await db.delete(weighIn).where(eq(weighIn.userId, seeded.userId))
    await resetDemoAccount(seeded.userId, today)
    const restoredWeights = await db
      .select()
      .from(weighIn)
      .where(eq(weighIn.userId, seeded.userId))
    expect(restoredWeights.length).toBeGreaterThanOrEqual(6)
  })
})
