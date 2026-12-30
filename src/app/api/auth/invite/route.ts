import { NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { z } from "zod"
import { requireInviteCode } from "@/server/auth-validation"
import { handleApiError } from "@/server/api-error"
import { invalidateUserProfile } from "@/server/cache"
import { db } from "@/server/db"
import { user } from "@/server/db/schema"
import { getSessionUser } from "@/server/session"

const inviteSchema = z.object({
  inviteCode: z.string().trim().min(1, { error: "Kode undangan wajib diisi" }),
})

export async function POST(req: Request) {
  try {
    const sessionUser = await getSessionUser()
    if (!sessionUser) {
      throw new Error("UNAUTHORIZED")
    }

    const body = await req.json()
    const { inviteCode } = inviteSchema.parse(body)
    requireInviteCode(inviteCode, process.env.INVITE_CODE ?? "")

    await db
      .update(user)
      .set({ inviteVerified: true, updatedAt: new Date() })
      .where(eq(user.id, sessionUser.userId))

    invalidateUserProfile(sessionUser.userId)
    return NextResponse.json({ inviteVerified: true })
  } catch (error) {
    return handleApiError(error)
  }
}
