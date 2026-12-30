import { NextResponse } from "next/server"
import { ZodError } from "zod"
import { DEMO_RESTRICTED_PREFIX } from "./demo-policy"

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    const first = error.issues[0]?.message ?? "Data tidak valid"
    return NextResponse.json({ error: first }, { status: 422 })
  }
  const message = error instanceof Error ? error.message : "Terjadi kesalahan pada server"
  if (message === "UNAUTHORIZED" || message === "Unauthorized") {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 })
  }
  if (message === "INVITE_REQUIRED") {
    return NextResponse.json(
      { error: "Akun perlu aktivasi kode undangan terlebih dahulu" },
      { status: 403 }
    )
  }
  if (message.startsWith(DEMO_RESTRICTED_PREFIX)) {
    return NextResponse.json(
      { error: message.slice(DEMO_RESTRICTED_PREFIX.length) },
      { status: 403 }
    )
  }
  return NextResponse.json({ error: message }, { status: 400 })
}
