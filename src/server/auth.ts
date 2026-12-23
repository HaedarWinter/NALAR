import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { db } from "./db"
import * as schema from "./db/schema"
import { requireInviteCode } from "./auth-validation"
import { checkLoginThrottle } from "./auth-validation"
import { eq } from "drizzle-orm"

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 10 },
  session: { expiresIn: 60 * 60 * 24 * 30 },
  user: { additionalFields: { inviteCode: { type: "string", required: true, input: true, returned: false } } },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          try {
            requireInviteCode(String(user.inviteCode ?? ""), process.env.INVITE_CODE ?? "")
          } catch {
            throw new APIError("BAD_REQUEST", { message: "Kode undangan salah" })
          }
          return { data: user }
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const [user] = await db.select({ lastLoginAt: schema.user.lastLoginAt }).from(schema.user).where(eq(schema.user.id, session.userId)).limit(1)
          if (!checkLoginThrottle(user?.lastLoginAt ?? null)) {
            throw new APIError("TOO_MANY_REQUESTS", { message: "Tunggu 1 menit sebelum login lagi" })
          }
          return { data: session }
        },
        after: async (session) => {
          await db.update(schema.user).set({ lastLoginAt: new Date() }).where(eq(schema.user.id, session.userId))
        },
      },
    },
  },
})
