import { timingSafeEqual } from "node:crypto"
import { z } from "zod"

export type Session = {
  user: {
    id: string
    inviteVerified?: boolean
  }
}

export const registrationSchema = z.object({
  name: z.string().trim().min(1, { error: "Nama wajib diisi" }),
  email: z.email({ error: "Email tidak valid" }),
  password: z.string().min(10, { error: "Password minimal 10 karakter" }),
  inviteCode: z.string().min(1, { error: "Kode undangan wajib diisi" }),
})

export function requireInviteCode(input: string, expected: string): true {
  if (!expected || !input) {
    throw new Error("Kode undangan salah")
  }
  const a = Buffer.from(input, "utf8")
  const b = Buffer.from(expected, "utf8")
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new Error("Kode undangan salah")
  }
  return true
}

export function resolveUserCreateInviteState(params: {
  path?: string
  inviteCode?: unknown
  expectedInviteCode: string
}): boolean {
  const isOAuthCallback = Boolean(params.path?.includes("/callback/"))
  if (isOAuthCallback) {
    return false
  }
  const code = typeof params.inviteCode === "string" ? params.inviteCode : ""
  requireInviteCode(code, params.expectedInviteCode)
  return true
}

export function validateRegistration(input: unknown, expectedInviteCode: string) {
  const data = registrationSchema.parse(input)
  requireInviteCode(data.inviteCode, expectedInviteCode)
  return data
}

export async function requireUserId(session: Session | null): Promise<string> {
  if (!session?.user?.id) throw new Error("Unauthorized")
  return session.user.id
}

export function checkLoginThrottle(lastLoginAt: Date | null): boolean {
  if (!lastLoginAt) return true
  const now = new Date()
  const diff = now.getTime() - lastLoginAt.getTime()
  return diff >= 60000
}

export function isGoogleAuthConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  const clientId = env.GOOGLE_CLIENT_ID?.trim() ?? ""
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim() ?? ""
  if (!clientId || !clientSecret) return false
  if (clientId.toLowerCase().includes("placeholder") || clientSecret.toLowerCase().includes("placeholder")) {
    return false
  }
  return true
}
