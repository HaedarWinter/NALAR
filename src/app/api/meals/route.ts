import { headers } from "next/headers"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/server/auth"
import { createMeal, getMealByDate } from "@/server/repos/meal"
import { base64ToUint8Array, callGeminiVision, extractNutritionFromGemini, validatePhoto } from "@/server/services/ai"
import { getGeminiKey } from "@/server/services/profile"

const createMealSchema = z.object({
  clientId: z.string().min(1),
  eatenAt: z.string().datetime(),
  timezone: z.string().min(1),
  slot: z.enum(["breakfast", "lunch", "dinner", "snack"]),
  source: z.enum(["manual", "photo"]),
  items: z.array(
    z.object({
      food: z.string().min(1),
      kcal: z.number().int().nonnegative(),
      proteinG: z.number().nonnegative(),
      carbsG: z.number().nonnegative(),
      fatG: z.number().nonnegative(),
      quantity: z.string().optional(),
    })
  ),
  photo: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const parsed = createMealSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", issues: parsed.error.issues }, { status: 422 })
  }

  let { clientId, eatenAt, timezone, slot, source, items, photo } = parsed.data

  if (photo) {
    try {
      const buffer = base64ToUint8Array(photo)
      validatePhoto(buffer, buffer.length)
      const apiKey = await getGeminiKey(session.user.id)
      if (!apiKey) {
        return NextResponse.json({ error: "API key Gemini belum diatur" }, { status: 400 })
      }
      const prompt = "Extract semua makanan dan nutrisi per item (kcal, proteinG, carbsG, fatG) dari foto. Return JSON: { items: [{ food: string, kcal: number, proteinG: number, carbsG: number, fatG: number }] }"
      const rawText = await callGeminiVision(apiKey, photo, prompt)
      const extractedItems = extractNutritionFromGemini(rawText)
      items = [...items, ...extractedItems]
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal memproses foto"
      return NextResponse.json({ error: message }, { status: 400 })
    }
  }

  const result = await createMeal(session.user.id, {
    clientId,
    eatenAt: new Date(eatenAt),
    timezone,
    slot,
    source,
    items,
  })

  return NextResponse.json(result)
}

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const date = req.nextUrl.searchParams.get("date")
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date format, expected YYYY-MM-DD" }, { status: 400 })
  }

  const meals = await getMealByDate(session.user.id, date)
  return NextResponse.json({ meals })
}
