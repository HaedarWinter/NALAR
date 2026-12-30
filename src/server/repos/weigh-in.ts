import { and, desc, eq, gte, or } from "drizzle-orm"
import { getGoalMode } from "../../domain/target"
import { addDaysUtc } from "../../domain/time"
import { evaluateWeightSuggestion } from "../../domain/trend"
import { db } from "../db"
import { weighIn } from "../db/schema"
import { getDailyHistory } from "./meal"
import { getProfileAndTarget } from "../services/profile"

export async function upsertWeighIn(
  userId: string,
  input: {
    clientId: string
    localDate: string
    weightKg: number
  }
) {
  if (!userId) throw new Error("Unauthorized")

  const existingByClient = await db
    .select()
    .from(weighIn)
    .where(and(eq(weighIn.userId, userId), eq(weighIn.clientId, input.clientId)))
    .limit(1)

  if (existingByClient.length > 0) {
    return {
      ...existingByClient[0],
      weightKg: Number(existingByClient[0].weightKg),
      isNew: false,
    }
  }

  const [saved] = await db
    .insert(weighIn)
    .values({
      userId,
      clientId: input.clientId,
      localDate: input.localDate,
      weightKg: String(Number(input.weightKg.toFixed(1))),
      recordedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [weighIn.userId, weighIn.localDate],
      set: {
        weightKg: String(Number(input.weightKg.toFixed(1))),
        recordedAt: new Date(),
      },
    })
    .returning()

  return {
    ...saved,
    weightKg: Number(saved.weightKg),
    isNew: true,
  }
}

export async function deleteWeighIn(userId: string, weighInId: string): Promise<boolean> {
  if (!userId) throw new Error("Unauthorized")
  const deleted = await db
    .delete(weighIn)
    .where(
      and(
        eq(weighIn.userId, userId),
        or(eq(weighIn.id, weighInId), eq(weighIn.clientId, weighInId))
      )
    )
    .returning({ id: weighIn.id })
  return deleted.length > 0
}

export async function listWeighIns(userId: string, days: number, today: string) {
  const start = addDaysUtc(today, -(days - 1))
  const rows = await db
    .select()
    .from(weighIn)
    .where(and(eq(weighIn.userId, userId), gte(weighIn.localDate, start)))
    .orderBy(desc(weighIn.localDate))

  return rows.map((r) => ({
    id: r.id,
    clientId: r.clientId,
    localDate: r.localDate,
    weightKg: Number(r.weightKg),
    recordedAt: r.recordedAt.toISOString(),
  }))
}

export async function getWeighInSummary(
  userId: string,
  today: string,
  preloaded?: {
    profile?: { surplusKcal: number } | null
    target: { kcal: number; effectiveDate: string } | null
    history7d: { averageKcal: number | null; loggedDaysCount: number }
  }
) {
  const weighInsPromise = listWeighIns(userId, 30, today)
  const targetPromise = preloaded
    ? Promise.resolve({ profile: preloaded.profile ?? null, target: preloaded.target })
    : getProfileAndTarget(userId)
  const historyPromise = preloaded
    ? Promise.resolve(preloaded.history7d)
    : getDailyHistory(userId, 7, today)

  const [{ profile, target }, weighIns, history7d] = await Promise.all([
    targetPromise,
    weighInsPromise,
    historyPromise,
  ])

  const currentTargetKcal = target?.kcal ?? 2000
  const avgIntakeRatio7d =
    history7d.averageKcal !== null && currentTargetKcal > 0
      ? history7d.averageKcal / currentTargetKcal
      : null

  const goalMode = getGoalMode(profile?.surplusKcal ?? 300)

  const suggestion = evaluateWeightSuggestion({
    today,
    currentTargetKcal,
    lastTargetUpdatedDate: target?.effectiveDate ?? null,
    avgIntakeRatio7d,
    goalMode,
    weighIns: weighIns.map((w) => ({ localDate: w.localDate, weightKg: w.weightKg })),
  })

  return {
    weighIns,
    currentTargetKcal,
    avgIntake7d: history7d.averageKcal,
    loggedDays7d: history7d.loggedDaysCount,
    suggestion,
  }
}
