import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { APIError, createAuthMiddleware, getSessionFromCtx } from "better-auth/api"
import { nextCookies } from "better-auth/next-js"
import { getSiteUrl } from "@/lib/site-url"
import { db } from "./db"
import * as schema from "./db/schema"
import {
  isGoogleAuthConfigured,
  resolveUserCreateInviteState,
} from "./auth-validation"
import { assertNotDemoAccount } from "./demo-policy"

function resolveAllowedHosts(): string[] {
  const hosts = new Set(["localhost:*", "127.0.0.1:*", "*.vercel.app"])
  for (const raw of [
    process.env.BETTER_AUTH_URL,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
  ]) {
    if (!raw?.trim()) continue
    try {
      const normalized = /^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`
      hosts.add(new URL(normalized).host)
    } catch {
      // ignore invalid URL entries
    }
  }
  return Array.from(hosts)
}

export const auth = betterAuth({
  baseURL: {
    allowedHosts: resolveAllowedHosts(),
    fallback: getSiteUrl(),
  },
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 10 },
  ...(isGoogleAuthConfigured()
    ? {
        socialProviders: {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID ?? "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
          },
        },
      }
    : {}),
  session: { expiresIn: 60 * 60 * 24 * 30 },
  user: {
    additionalFields: {
      inviteCode: {
        type: "string",
        required: false,
        input: true,
        returned: false,
      },
      inviteVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
        returned: true,
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/change-password") {
        const currentSession = await getSessionFromCtx(ctx)
        try {
          assertNotDemoAccount(currentSession?.user?.email, "Ubah password")
        } catch (err) {
          const rawMsg = err instanceof Error ? err.message : "Aksi ditolak pada akun demo"
          throw new APIError("FORBIDDEN", {
            message: rawMsg.replace("DEMO_RESTRICTED:", ""),
          })
        }
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          let verified = false
          try {
            verified = resolveUserCreateInviteState({
              path: ctx?.path,
              inviteCode: user.inviteCode,
              expectedInviteCode: process.env.INVITE_CODE ?? "",
            })
          } catch {
            throw new APIError("BAD_REQUEST", { message: "Kode undangan salah" })
          }

          return {
            data: {
              ...user,
              inviteCode: "",
              inviteVerified: verified,
            },
          }
        },
      },
    },
  },
  plugins: [nextCookies()],
})

export type SessionData = Awaited<ReturnType<typeof auth.api.getSession>>
