import { describe, expect, it } from "vitest"
import { saveProfile } from "./profile"

describe("saveProfile", () => {
  it("rejects profile input for an underage user", async () => {
    await expect(saveProfile("user-1", {
      birthDate: "2010-01-01",
      heightCm: 175,
      weightKg: 55,
      sex: "male",
      activity: 1.55,
      surplusKcal: 300,
      timezone: "Asia/Jakarta",
    }, "2026-12-23")).rejects.toThrow("Usia harus 18–80 tahun")
  })
})
