import { NextResponse } from "next/server"
import { localDate } from "@/domain/time"
import { invalidateUserProfile } from "@/server/cache"
import { handleApiError } from "@/server/api-error"
import { getProfileAndTarget, saveProfile } from "@/server/services/profile"
import { requireVerifiedSession } from "@/server/session"

export async function GET() {
  try {
    const { userId } = await requireVerifiedSession()
    const data = await getProfileAndTarget(userId)
    return NextResponse.json(data)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(request: Request) {
  try {
    const { userId } = await requireVerifiedSession()
    const body = await request.json()
    const tz = typeof body?.timezone === "string" ? body.timezone : "Asia/Jakarta"
    const today = localDate(new Date(), tz)
    const target = await saveProfile(userId, body, today)
    invalidateUserProfile(userId)
    const refreshed = await getProfileAndTarget(userId)
    return NextResponse.json({ target, profile: refreshed.profile })
  } catch (error) {
    return handleApiError(error)
  }
}
