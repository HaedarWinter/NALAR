import { randomUUID } from "node:crypto"
import { z } from "zod"
import { calcTarget } from "../../domain/target"

const activity = z.union([z.literal(1.2), z.literal(1.375), z.literal(1.55), z.literal(1.725), z.literal(1.9)])
const surplusKcal = z.union([z.literal(250), z.literal(300), z.literal(500)])

export const profileSchema = z.object({
  birthDate: z.iso.date(),
  heightCm: z.coerce.number(),
  weightKg: z.union([z.coerce.number(), z.string()]),
  sex: z.enum(["male", "female"]),
  activity,
  surplusKcal,
  timezone: z.string().min(1),
})

export async function saveProfile(userId: string, input: unknown, today: string) {
  if (!userId) throw new Error("Unauthorized")
  const data = profileSchema.parse(input)
  const target = calcTarget(data, today)
  const weightKg = typeof data.weightKg === "string" ? Number(data.weightKg.replace(",", ".")) : data.weightKg
  const [{ db }, { profile, target: targetTable }] = await Promise.all([
    import("../db"),
    import("../db/schema"),
  ])

  await db.batch([
    db.insert(profile).values({
      userId,
      heightCm: data.heightCm,
      startWeightKg: String(weightKg),
      birthDate: data.birthDate,
      sex: data.sex,
      activity: String(data.activity),
      surplusKcal: data.surplusKcal,
      timezone: data.timezone,
    }).onConflictDoUpdate({ target: profile.userId, set: {
      heightCm: data.heightCm,
      startWeightKg: String(weightKg),
      birthDate: data.birthDate,
      sex: data.sex,
      activity: String(data.activity),
      surplusKcal: data.surplusKcal,
      timezone: data.timezone,
    } }),
    db.insert(targetTable).values({ id: randomUUID(), userId, effectiveDate: today, ...target, source: "profile" }),
  ])

  return target
}
