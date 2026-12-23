import { z } from "zod"

export type Session = { user: { id: string } }

export const registrationSchema = z.object({
  name: z.string().trim().min(1, { error: "Nama wajib diisi" }),
  email: z.email({ error: "Email tidak valid" }),
  password: z.string().min(10, { error: "Password minimal 10 karakter" }),
  inviteCode: z.string().min(1, { error: "Kode undangan wajib diisi" }),
})

export function requireInviteCode(input: string, expected: string): true {
  if (!expected || input !== expected) throw new Error("Kode undangan salah")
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
  return diff >= 60000 // ponytail: 1min throttle, upgrade to 5 attempts per 15min when abuse observed
}
