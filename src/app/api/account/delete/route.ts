import { eq } from "drizzle-orm"
import { NextResponse } from "next/server"
import { z } from "zod"
import { invalidateUserProfile } from "@/server/cache"
import { handleApiError } from "@/server/api-error"
import { db } from "@/server/db"
import { user } from "@/server/db/schema"
import { assertNotDemoAccount } from "@/server/demo-policy"
import { requireVerifiedSession } from "@/server/session"

const deleteSchema = z.object({
  confirmation: z.literal("HAPUS", {
    error: "Ketik HAPUS dengan huruf besar untuk menghapus akun secara permanen",
  }),
})

export async function POST(req: Request) {
  try {
    const { userId, email } = await requireVerifiedSession()
    assertNotDemoAccount(email, "Hapus Akun")
    const body = await req.json()
    deleteSchema.parse(body)

    await db.delete(user).where(eq(user.id, userId))
    invalidateUserProfile(userId)

    return NextResponse.json({ deleted: true })
  } catch (error) {
    return handleApiError(error)
  }
}
