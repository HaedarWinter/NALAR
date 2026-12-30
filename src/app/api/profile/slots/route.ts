import { NextResponse } from "next/server"
import { invalidateUserProfile } from "@/server/cache"
import { handleApiError } from "@/server/api-error"
import { updateSlotSplit } from "@/server/services/profile"
import { requireVerifiedSession } from "@/server/session"

export async function PUT(request: Request) {
  try {
    const { userId } = await requireVerifiedSession()
    const body = await request.json()
    const slotSplit = await updateSlotSplit(userId, body)
    invalidateUserProfile(userId)
    return NextResponse.json({ slotSplit })
  } catch (error) {
    return handleApiError(error)
  }
}
