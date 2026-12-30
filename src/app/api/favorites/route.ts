import { NextResponse } from "next/server"
import { z } from "zod"
import { invalidateUserBootstrap } from "@/server/cache"
import { handleApiError } from "@/server/api-error"
import { createFavorite, listFavorites } from "@/server/repos/favorite"
import { requireVerifiedSession } from "@/server/session"

const createFavoriteSchema = z.object({
  name: z.string().trim().min(1, { error: "Nama favorit wajib diisi" }),
  defaultSlot: z.string().default("makan_siang"),
  items: z
    .array(
      z.object({
        food: z.string().trim().min(1),
        portionText: z.string().trim().default("1 porsi"),
        grams: z.coerce.number().min(1).default(100),
        kcal: z.coerce.number().nonnegative(),
        proteinG: z.coerce.number().nonnegative(),
        carbsG: z.coerce.number().nonnegative(),
        fatG: z.coerce.number().nonnegative(),
        quantity: z.coerce.number().int().min(1).default(1),
      })
    )
    .min(1),
})

export async function GET() {
  try {
    const { userId } = await requireVerifiedSession()
    const favorites = await listFavorites(userId)
    return NextResponse.json({ favorites })
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await requireVerifiedSession()
    const body = await req.json()
    const parsed = createFavoriteSchema.parse(body)
    const created = await createFavorite(userId, parsed)
    invalidateUserBootstrap(userId)
    return NextResponse.json({ favorite: created })
  } catch (error) {
    return handleApiError(error)
  }
}
