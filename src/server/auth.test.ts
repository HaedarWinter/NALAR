import { describe, expect, it } from "vitest"
import { requireInviteCode, requireUserId, validateRegistration } from "./auth-validation"

describe("auth", () => {
  it("rejects registration without the configured invite code", () => {
    expect(() => requireInviteCode("wrong", "secret")).toThrow("Kode undangan salah")
  })

  it("accepts the configured invite code", () => {
    expect(requireInviteCode("secret", "secret")).toBe(true)
  })

  it("rejects short passwords during registration", () => {
    expect(() => validateRegistration({ name: "A", email: "a@example.com", password: "short", inviteCode: "secret" }, "secret")).toThrow("Password minimal 10 karakter")
  })

  it("rejects missing sessions", async () => {
    await expect(requireUserId(null)).rejects.toThrow("Unauthorized")
  })

  it("returns the current user id", async () => {
    await expect(requireUserId({ user: { id: "user-1" } })).resolves.toBe("user-1")
  })
})
