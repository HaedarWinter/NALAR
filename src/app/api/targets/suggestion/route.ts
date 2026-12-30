import { NextResponse } from "next/server"
import { localDate } from "@/domain/time"
import { invalidateUserProfile } from "@/server/cache"
import { handleApiError } from "@/server/api-error"
import { getWeighInSummary } from "@/server/repos/weigh-in"
import { applyCalorieAdjustment, getProfileAndTarget } from "@/server/services/profile"
import { requireVerifiedSession } from "@/server/session"

export async function POST() {
  try {
    const { userId } = await requireVerifiedSession()
    const { profile } = await getProfileAndTarget(userId)
    const today = localDate(new Date(), profile?.timezone ?? "Asia/Jakarta")
    const summary = await getWeighInSummary(userId, today)

    if (
      summary.suggestion.status !== "increase" &&
      summary.suggestion.status !== "decrease"
    ) {
      return NextResponse.json(
        { error: summary.suggestion.message },
        { status: 400 }
      )
    }

    const updatedTarget = await applyCalorieAdjustment(
      userId,
      summary.suggestion.deltaKcal,
      today,
      summary.suggestion.message
    )

    invalidateUserProfile(userId)
    return NextResponse.json({ target: updatedTarget })
  } catch (error) {
    return handleApiError(error)
  }
}
