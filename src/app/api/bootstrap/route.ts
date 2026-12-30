import { NextResponse } from "next/server"
import { handleApiError } from "@/server/api-error"
import { buildBootstrapForUser } from "@/server/load-bootstrap"
import { requireVerifiedSession } from "@/server/session"

export async function GET() {
  try {
    const session = await requireVerifiedSession()
    const snapshot = await buildBootstrapForUser(session)
    if (!snapshot) {
      return NextResponse.json(
        { error: "Lengkapi profil terlebih dahulu", needsProfile: true },
        { status: 404 }
      )
    }
    return NextResponse.json(snapshot, {
      headers: { "Cache-Control": "private, no-store, max-age=0" },
    })
  } catch (error) {
    return handleApiError(error)
  }
}
