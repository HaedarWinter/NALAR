import { NextResponse } from "next/server"
import { headers } from "next/headers"
import { auth } from "@/server/auth"
import { saveProfile } from "@/server/services/profile"

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const body = await request.json()
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: body.timezone || "Asia/Jakarta" }).format(new Date())
    const target = await saveProfile(session.user.id, body, today)
    return NextResponse.json({ target })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Data profil tidak valid"
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
