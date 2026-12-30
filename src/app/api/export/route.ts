import { NextResponse } from "next/server"
import { localDate } from "@/domain/time"
import { handleApiError } from "@/server/api-error"
import { buildUserCsvExport } from "@/server/services/export"
import { getProfileAndTarget } from "@/server/services/profile"
import { requireVerifiedSession } from "@/server/session"

export async function GET() {
  try {
    const { userId } = await requireVerifiedSession()
    const { profile } = await getProfileAndTarget(userId)
    const today = localDate(new Date(), profile?.timezone ?? "Asia/Jakarta")
    const csv = await buildUserCsvExport(userId)

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="nalar-export-${today}.csv"`,
        "Cache-Control": "no-store",
      },
    })
  } catch (error) {
    return handleApiError(error)
  }
}
