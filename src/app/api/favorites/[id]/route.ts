import { NextResponse } from "next/server"
import { invalidateUserBootstrap } from "@/server/cache"
import { handleApiError } from "@/server/api-error"
import { deleteFavorite } from "@/server/repos/favorite"
import { requireVerifiedSession } from "@/server/session"

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await requireVerifiedSession()
    const { id } = await context.params
    const ok = await deleteFavorite(userId, id)
    if (!ok) {
      return NextResponse.json({ error: "Favorit tidak ditemukan" }, { status: 404 })
    }
    invalidateUserBootstrap(userId)
    return NextResponse.json({ deleted: true, id })
  } catch (error) {
    return handleApiError(error)
  }
}
