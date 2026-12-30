import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { localDate } from "@/domain/time"
import { invalidateUserBootstrap } from "@/server/cache"
import { handleApiError } from "@/server/api-error"
import { getWeighInSummary, upsertWeighIn } from "@/server/repos/weigh-in"
import { getProfileAndTarget } from "@/server/services/profile"
import { requireVerifiedSession } from "@/server/session"

const createWeighInSchema = z.object({
  clientId: z.string().min(1),
  localDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Tanggal tidak valid" }).optional(),
  weightKg: z.union([z.number(), z.string()]).transform((v) => {
    const raw = typeof v === "number" ? String(v) : v.trim().replace(",", ".")
    const num = Number(raw)
    if (Number.isNaN(num) || num < 30 || num > 250) {
      throw new Error("Berat badan harus antara 30,0 sampai 250,0 kg")
    }
    return Number(num.toFixed(1))
  }),
})

export async function GET(req: NextRequest) {
  try {
    const { userId } = await requireVerifiedSession()
    const { profile } = await getProfileAndTarget(userId)
    const todayParam = req.nextUrl.searchParams.get("today")
    const today =
      todayParam && /^\d{4}-\d{2}-\d{2}$/.test(todayParam)
        ? todayParam
        : localDate(new Date(), profile?.timezone ?? "Asia/Jakarta")
    const summary = await getWeighInSummary(userId, today)
    return NextResponse.json(summary)
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId } = await requireVerifiedSession()
    const body = await req.json()
    const parsed = createWeighInSchema.parse(body)
    const { profile } = await getProfileAndTarget(userId)
    const today = localDate(new Date(), profile?.timezone ?? "Asia/Jakarta")

    const saved = await upsertWeighIn(userId, {
      clientId: parsed.clientId,
      localDate: parsed.localDate ?? today,
      weightKg: parsed.weightKg,
    })
    invalidateUserBootstrap(userId)
    const summary = await getWeighInSummary(userId, today)
    return NextResponse.json({ saved, summary })
  } catch (error) {
    return handleApiError(error)
  }
}
