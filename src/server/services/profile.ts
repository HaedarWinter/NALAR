import { randomUUID } from "node:crypto"
import { z } from "zod"
import { calcTarget } from "../../domain/target"
import { db } from "../db"
import { profile as profileTable, target as targetTable } from "../db/schema"

const activity = z.union([z.literal(1.2), z.literal(1.375), z.literal(1.55), z.literal(1.725), z.literal(1.9)])
const surplusKcal = z.union([z.literal(250), z.literal(300), z.literal(500)])

const ianaTimezones = Intl.supportedValuesOf("timeZone")

export const profileSchema = z.object({
  birthDate: z.string().date(),
  heightCm: z.coerce.number(),
  weightKg: z.string().transform(v => {
    const num = Number(v.replace(",", "."))
    if (isNaN(num) || num < 30 || num > 250) throw new Error("Berat harus 30–250 kg")
    return num
  }),
  sex: z.enum(["male", "female"]),
  activity,
  surplusKcal,
  timezone: z.string().refine(tz => ianaTimezones.includes(tz), { message: "Zona waktu tidak valid" }),
  geminiApiKey: z.string().optional(),
})

export async function saveProfile(userId: string, input: unknown, today: string) {
  if (!userId) throw new Error("Unauthorized")
  const data = profileSchema.parse(input)
  const target = calcTarget(data, today)

  await db.batch([
    db.insert(profileTable).values({
      userId,
      heightCm: data.heightCm,
      startWeightKg: String(data.weightKg),
      birthDate: data.birthDate,
      sex: data.sex,
      activity: String(data.activity),
      surplusKcal: data.surplusKcal,
      timezone: data.timezone,
      geminiApiKey: data.geminiApiKey || null,
    }).onConflictDoUpdate({ target: profileTable.userId, set: {
      heightCm: data.heightCm,
      startWeightKg: String(data.weightKg),
      birthDate: data.birthDate,
      sex: data.sex,
      activity: String(data.activity),
      surplusKcal: data.surplusKcal,
      timezone: data.timezone,
      geminiApiKey: data.geminiApiKey || null,
    } }),
    db.insert(targetTable).values({ id: randomUUID(), userId, effectiveDate: today, ...target, source: "profile" }),
  ])

  return target
}

export async function getGeminiKey(userId: string): Promise<string | null> {
  const row = await db.query.profile.findFirst({ where: (p, { eq }) => eq(p.userId, userId) })
  return row?.geminiApiKey || null
}
