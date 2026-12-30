import { NextResponse } from "next/server"
import { auth } from "@/server/auth"
import { handleApiError } from "@/server/api-error"
import { invalidateUserProfile } from "@/server/cache"
import {
  ensureDemoAccountSeeded,
  getDemoAccountPassword,
} from "@/server/services/demo-seed"

export async function POST(req: Request) {
  try {
    const demo = await ensureDemoAccountSeeded()
    invalidateUserProfile(demo.userId)

    const authResponse = await auth.api.signInEmail({
      body: {
        email: demo.email,
        password: getDemoAccountPassword(),
      },
      headers: req.headers,
      asResponse: true,
    })

    if (!authResponse.ok) {
      return NextResponse.json(
        { error: "Gagal membuka sesi akun demo. Silakan coba lagi." },
        { status: 500 }
      )
    }

    const headers = new Headers()
    const setCookies =
      typeof authResponse.headers.getSetCookie === "function"
        ? authResponse.headers.getSetCookie()
        : []

    for (const cookie of setCookies) {
      headers.append("set-cookie", cookie)
    }
    const singleCookie = authResponse.headers.get("set-cookie")
    if (setCookies.length === 0 && singleCookie) {
      headers.append("set-cookie", singleCookie)
    }
    headers.set("Cache-Control", "no-store")

    return NextResponse.json({ ok: true, email: demo.email }, { status: 200, headers })
  } catch (error) {
    return handleApiError(error)
  }
}
