import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { db } from "./db"
import * as schema from "./db/schema"
import { requireInviteCode } from "./auth-validation"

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
  },
})
