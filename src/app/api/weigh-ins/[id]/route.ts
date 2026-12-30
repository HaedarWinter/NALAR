import { NextResponse } from "next/server"
import { localDate } from "@/domain/time"
import { handleApiError } from "@/server/api-error"
import { invalidateUserBootstrap } from "@/server/cache"
import { deleteWeighIn, getWeighInSummary } from "@/server/repos/weigh-in"
import { getProfileAndTarget } from "@/server/services/profile"
import { requireVerifiedSession } from "@/server/session"

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await requireVerifiedSession()
    const { id } = await context.params
    const deleted = await deleteWeighIn(userId, id)
    if (!deleted) {
      return NextResponse.json({ error: "Catatan timbang tidak ditemukan" }, { status: 404 })
    }
    invalidateUserBootstrap(userId)
    const { profile } = await getProfileAndTarget(userId)
    const today = localDate(new Date(), profile?.timezone ?? "Asia/Jakarta")
    const summary = await getWeighInSummary(userId, today)
    return NextResponse.json({ deleted: true, id, summary })
  } catch (error) {
    return handleApiError(error)
  }
}
