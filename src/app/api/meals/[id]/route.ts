import { NextResponse } from "next/server"
import { handleApiError } from "@/server/api-error"
import { invalidateUserBootstrap } from "@/server/cache"
import { deleteMeal, updateMeal } from "@/server/repos/meal"
import { requireVerifiedSession } from "@/server/session"
import { updateMealSchema } from "@/server/validation/meal"

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await requireVerifiedSession()
    const { id } = await context.params
    const body = await req.json()
    const parsed = updateMealSchema.parse(body)

    const updated = await updateMeal(userId, id, {
      slot: parsed.slot,
      items: parsed.items,
    })
    if (!updated) {
      return NextResponse.json({ error: "Catatan makan tidak ditemukan" }, { status: 404 })
    }

    invalidateUserBootstrap(userId)
    return NextResponse.json({ updated: true, id })
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await requireVerifiedSession()
    const { id } = await context.params
    const deleted = await deleteMeal(userId, id)
    if (!deleted) {
      return NextResponse.json({ error: "Catatan makan tidak ditemukan" }, { status: 404 })
    }
    invalidateUserBootstrap(userId)
    return NextResponse.json({ deleted: true, id })
  } catch (error) {
    return handleApiError(error)
  }
}
