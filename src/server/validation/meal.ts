import { z } from "zod"

export const mealSlotEnum = z.enum([
  "sarapan",
  "camilan_pagi",
  "makan_siang",
  "camilan_sore",
  "makan_malam",
  "breakfast",
  "lunch",
  "dinner",
  "snack",
])

export const mealItemsSchema = z
  .array(
    z.object({
      food: z.string().trim().min(1, { error: "Nama makanan wajib diisi" }),
      portionText: z.string().trim().min(1).optional(),
      grams: z.coerce.number().min(0).max(5000).optional(),
      kcal: z.coerce.number().nonnegative().max(10000),
      proteinG: z.coerce.number().nonnegative().max(1000),
      carbsG: z.coerce.number().nonnegative().max(1000),
      fatG: z.coerce.number().nonnegative().max(1000),
      confidence: z.enum(["high", "medium", "low"]).optional(),
      quantity: z.union([z.number().int().min(1), z.string()]).optional(),
    })
  )
  .min(1, { error: "Minimal satu makanan wajib diisi" })

export const createMealSchema = z.object({
  clientId: z.string().min(1),
  eatenAt: z.string().datetime(),
  timezone: z.string().min(1),
  slot: mealSlotEnum,
  source: z.enum(["manual", "photo", "scan", "favorite"]),
  thumbnail: z.string().nullable().optional(),
  aiRaw: z
    .object({
      assumption: z.string().optional(),
      model: z.string().optional(),
    })
    .nullable()
    .optional(),
  items: mealItemsSchema,
})

export const updateMealSchema = z.object({
  slot: mealSlotEnum.optional(),
  items: mealItemsSchema.optional(),
})
