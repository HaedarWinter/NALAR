import { describe, expect, it } from "vitest"
import { calcTarget } from "./target"

describe("calcTarget", () => {
  const input = {
    birthDate: "2004-12-22",
    heightCm: 175,
    weightKg: 55,
    sex: "male" as const,
    activity: 1.55,
    surplusKcal: 300 as const,
  }

  it("calculates documented male bulking target", () => {
    expect(calcTarget(input, "2026-12-22")).toEqual({ kcal: 2690, proteinG: 99, carbsG: 405, fatG: 75 })
  })

  it("rejects people younger than 18", () => {
    expect(() => calcTarget({ ...input, birthDate: "2009-12-23" }, "2026-12-22")).toThrow("Usia harus 18–80 tahun")
  })

  it("accepts comma decimal weight", () => {
    expect(calcTarget({ ...input, weightKg: "55,5" }, "2026-12-22").proteinG).toBe(100)
  })
})
