import { randomUUID } from "node:crypto"
import { desc, eq } from "drizzle-orm"
import { DEFAULT_SLOT_SPLIT, SLOT_KEYS, type SlotSplit } from "../../domain/slots"
import { splitSlots } from "../../domain/summary"
import { calcTarget } from "../../domain/target"
import { db } from "../db"
import { profile as profileTable, target as targetTable } from "../db/schema"
import { saveAiKey } from "./ai-key"
import {
  applyCarbSafetyFloor,
  profileSchema,
  slotSplitSchema,
} from "./profile-rules"

export { profileSchema, slotSplitSchema, applyCarbSafetyFloor }

export async function saveProfile(userId: string, input: unknown, today: string) {
  if (!userId) throw new Error("Unauthorized")
  const data = profileSchema.parse(input)
  const target = calcTarget(data, today)

  await db.batch([
    db
      .insert(profileTable)
      .values({
        userId,
        heightCm: data.heightCm,
        startWeightKg: String(data.weightKg),
        birthDate: data.birthDate,
        sex: data.sex,
        activity: String(data.activity),
        surplusKcal: data.surplusKcal,
        timezone: data.timezone,
        slotSplit: DEFAULT_SLOT_SPLIT,
        geminiApiKey: null,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: profileTable.userId,
        set: {
          heightCm: data.heightCm,
          startWeightKg: String(data.weightKg),
          birthDate: data.birthDate,
          sex: data.sex,
          activity: String(data.activity),
          surplusKcal: data.surplusKcal,
          timezone: data.timezone,
          geminiApiKey: null,
          updatedAt: new Date(),
        },
      }),
    db.insert(targetTable).values({
      id: randomUUID(),
      userId,
      effectiveDate: today,
      ...target,
      source: "profile",
      reason: "Kalkulasi ulang profil",
    }),
  ])

  if (data.geminiApiKey && data.geminiApiKey.trim().length >= 10) {
    await saveAiKey(userId, data.geminiApiKey)
  }

  return target
}

export async function updateSlotSplit(userId: string, input: unknown): Promise<SlotSplit> {
  if (!userId) throw new Error("Unauthorized")
  const parsed = slotSplitSchema.parse(input)
  const split: SlotSplit = {
    sarapan: parsed.sarapan,
    camilan_pagi: parsed.camilan_pagi,
    makan_siang: parsed.makan_siang,
    camilan_sore: parsed.camilan_sore,
    makan_malam: parsed.makan_malam,
  }
  // Validates total = 100%
  splitSlots(2000, split)

  await db
    .update(profileTable)
    .set({ slotSplit: split, updatedAt: new Date() })
    .where(eq(profileTable.userId, userId))

  return split
}

export async function getProfileAndTarget(userId: string) {
  const [prof, latestTarget] = await Promise.all([
    db.query.profile.findFirst({
      where: eq(profileTable.userId, userId),
    }),
    db.query.target.findFirst({
      where: eq(targetTable.userId, userId),
      orderBy: [desc(targetTable.createdAt), desc(targetTable.effectiveDate)],
    }),
  ])

  const normalizedSplit: SlotSplit = { ...DEFAULT_SLOT_SPLIT }
  if (prof?.slotSplit) {
    for (const key of SLOT_KEYS) {
      if (typeof prof.slotSplit[key] === "number") {
        normalizedSplit[key] = prof.slotSplit[key]
      }
    }
  }

  return {
    profile: prof
      ? {
          heightCm: prof.heightCm,
          startWeightKg: Number(prof.startWeightKg),
          birthDate: prof.birthDate,
          sex: prof.sex as "male" | "female",
          activity: Number(prof.activity),
          surplusKcal: prof.surplusKcal,
          timezone: prof.timezone,
          slotSplit: normalizedSplit,
        }
      : null,
    target: latestTarget
      ? {
          id: latestTarget.id,
          effectiveDate: latestTarget.effectiveDate,
          kcal: latestTarget.kcal,
          proteinG: latestTarget.proteinG,
          carbsG: latestTarget.carbsG,
          fatG: latestTarget.fatG,
          source: latestTarget.source,
          reason: latestTarget.reason ?? null,
        }
      : null,
  }
}

export async function applyCalorieAdjustment(
  userId: string,
  deltaKcal: number,
  today: string,
  reason: string
) {
  const { profile: prof, target: latest } = await getProfileAndTarget(userId)
  if (!prof || !latest) {
    throw new Error("Lengkapi profil terlebih dahulu")
  }

  const nextKcal = Math.max(1200, latest.kcal + deltaKcal)
  const proteinG = latest.proteinG
  const fatG = Math.round((nextKcal * 0.25) / 9)
  const carbsG = applyCarbSafetyFloor(nextKcal, proteinG, fatG)

  const nextTarget = {
    id: randomUUID(),
    userId,
    effectiveDate: today,
    kcal: nextKcal,
    proteinG,
    carbsG,
    fatG,
    source: "suggestion",
    reason,
  }

  await db.insert(targetTable).values(nextTarget)
  return nextTarget
}
