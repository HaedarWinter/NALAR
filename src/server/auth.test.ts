import { describe, expect, it } from "vitest"
import {
  requireInviteCode,
  requireUserId,
  resolveUserCreateInviteState,
  validateRegistration,
} from "./auth-validation"

describe("auth & invite gate", () => {
  it("menolak pendaftaran tanpa atau salah kode undangan", () => {
    expect(() => requireInviteCode("wrong", "secret")).toThrow("Kode undangan salah")
    expect(() => requireInviteCode("", "secret")).toThrow("Kode undangan salah")
  })

  it("menerima kode undangan yang cocok dengan perbandingan aman", () => {
    expect(requireInviteCode("secret", "secret")).toBe(true)
  })

  it("menolak pendaftaran email jika kode undangan kosong meskipun lewat jalur hook", () => {
    expect(() =>
      resolveUserCreateInviteState({
        path: "/sign-up/email",
        inviteCode: "",
        expectedInviteCode: "secret",
      })
    ).toThrow("Kode undangan salah")

    expect(
      resolveUserCreateInviteState({
        path: "/sign-up/email",
        inviteCode: "secret",
        expectedInviteCode: "secret",
      })
    ).toBe(true)
  })

  it("menandai pengguna OAuth baru dengan inviteVerified=false untuk verifikasi undangan terpisah", () => {
    expect(
      resolveUserCreateInviteState({
        path: "/callback/google",
        inviteCode: undefined,
        expectedInviteCode: "secret",
      })
    ).toBe(false)
  })

  it("menolak kata sandi pendek saat pendaftaran email", () => {
    expect(() =>
      validateRegistration(
        { name: "A", email: "a@example.com", password: "short", inviteCode: "secret" },
        "secret"
      )
    ).toThrow("Password minimal 10 karakter")
  })

  it("menolak sesi kosong dan mengembalikan userId terverifikasi", async () => {
    await expect(requireUserId(null)).rejects.toThrow("Unauthorized")
    await expect(requireUserId({ user: { id: "user-1" } })).resolves.toBe("user-1")
  })
})
