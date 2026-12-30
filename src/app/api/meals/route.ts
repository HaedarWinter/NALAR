import { NextRequest, NextResponse } from "next/server"
import { localDate } from "@/domain/time"
import { handleApiError } from "@/server/api-error"
import { invalidateUserBootstrap } from "@/server/cache"
import { createMeal, getDailyHistory, getMealByDate } from "@/server/repos/meal"
import { getProfileAndTarget } from "@/server/services/profile"
import { requireVerifiedSession } from "@/server/session"
import { createMealSchema } from "@/server/validation/meal"

export async function POST(req: NextRequest) {
  try {
    const { userId } = await requireVerifiedSession()
    const body = await req.json()
    const parsed = createMealSchema.parse(body)

    const result = await createMeal(userId, {
      clientId: parsed.clientId,
      eatenAt: new Date(parsed.eatenAt),
      timezone: parsed.timezone,
      slot: parsed.slot,
      source: parsed.source,
      thumbnail: parsed.thumbnail ?? null,
      aiRaw: parsed.aiRaw ?? null,
      items: parsed.items,
    })

    invalidateUserBootstrap(userId)
    return NextResponse.json(result)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function GET(req: NextRequest) {
  try {
    const { userId } = await requireVerifiedSession()
    const daysParam = req.nextUrl.searchParams.get("days")

    if (daysParam) {
      const days = Number(daysParam) === 30 ? 30 : 7
      const { profile } = await getProfileAndTarget(userId)
      const tz = profile?.timezone ?? "Asia/Jakarta"
      const todayParam = req.nextUrl.searchParams.get("today")
      const today =
        todayParam && /^\d{4}-\d{2}-\d{2}$/.test(todayParam)
          ? todayParam
          : localDate(new Date(), tz)
      const history = await getDailyHistory(userId, days, today)
      return NextResponse.json(history)
    }

    const date = req.nextUrl.searchParams.get("date")
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "Format tanggal tidak valid, gunakan YYYY-MM-DD" },
        { status: 400 }
      )
    }

    const meals = await getMealByDate(userId, date)
    return NextResponse.json({ meals })
  } catch (error) {
    return handleApiError(error)
  }
}
