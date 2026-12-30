import { NextResponse } from "next/server"
import { handleApiError } from "@/server/api-error"
import { invalidateUserProfile } from "@/server/cache"
import { isDemoAccountEmail } from "@/server/demo-policy"
import { resetDemoAccount } from "@/server/services/demo-seed"
import { requireVerifiedSession } from "@/server/session"

export async function POST() {
  try {
    const session = await requireVerifiedSession()
    if (!isDemoAccountEmail(session.email)) {
      return NextResponse.json(
        { error: "Aksi reset hanya tersedia untuk akun demo." },
        { status: 403 }
      )
    }

    await resetDemoAccount(session.userId)
    invalidateUserProfile(session.userId)

    return NextResponse.json({ reset: true }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    return handleApiError(error)
  }
}
