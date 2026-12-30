import { headers } from "next/headers"
import { eq } from "drizzle-orm"
import { auth } from "./auth"
import { db } from "./db"
import { user } from "./db/schema"

export interface VerifiedSessionUser {
  userId: string
  name: string
  email: string
  image: string | null
  inviteVerified: boolean
}

export async function getSessionUser(): Promise<VerifiedSessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user?.id) return null

  const row = await db.query.user.findFirst({
    where: eq(user.id, session.user.id),
    columns: {
      id: true,
      name: true,
      email: true,
      image: true,
      inviteVerified: true,
    },
  })

  if (!row) return null
  return {
    userId: row.id,
    name: row.name,
    email: row.email,
    image: row.image,
    inviteVerified: row.inviteVerified,
  }
}

export async function requireVerifiedSession(): Promise<VerifiedSessionUser> {
  const current = await getSessionUser()
  if (!current) {
    throw new Error("UNAUTHORIZED")
  }
  if (!current.inviteVerified) {
    throw new Error("INVITE_REQUIRED")
  }
  return current
}
