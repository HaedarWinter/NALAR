import { z } from "zod"

const activity = z.union([
  z.literal(1.2),
  z.literal(1.375),
  z.literal(1.55),
  z.literal(1.725),
  z.literal(1.9),
])

const ianaTimezones = Intl.supportedValuesOf("timeZone")

export const profileSchema = z.object({
  birthDate: z.string().date(),
  heightCm: z.coerce.number().int().min(100).max(250),
  weightKg: z.union([z.number(), z.string()]).transform((v) => {
    const raw = typeof v === "number" ? String(v) : v.replace(",", ".")
    const num = Number(raw)
    if (Number.isNaN(num) || num < 30 || num > 250) {
      throw new Error("Berat harus 30-250 kg")
    }
    return Number(num.toFixed(1))
  }),
  sex: z.enum(["male", "female"]),
  activity,
  surplusKcal: z.coerce.number().int().min(-500).max(1000),
  timezone: z
    .string()
    .refine((tz) => ianaTimezones.includes(tz), { message: "Zona waktu tidak valid" }),
  geminiApiKey: z.string().optional(),
})

export const slotSplitSchema = z.object({
  sarapan: z.coerce.number().min(0).max(100),
  camilan_pagi: z.coerce.number().min(0).max(100),
  makan_siang: z.coerce.number().min(0).max(100),
  camilan_sore: z.coerce.number().min(0).max(100),
  makan_malam: z.coerce.number().min(0).max(100),
})

export function applyCarbSafetyFloor(
  kcal: number,
  proteinG: number,
  fatG: number
): number {
  return Math.max(50, Math.round((kcal - proteinG * 4 - fatG * 9) / 4))
}
