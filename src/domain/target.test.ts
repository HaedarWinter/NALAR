import { describe, expect, it } from "vitest"
import { calcTarget, getGoalMode } from "./target"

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

  it("calculates weight-loss deficit target with 1200 kcal safety floor and >= 50g carbs", () => {
    const res = calcTarget(
      {
        birthDate: "1996-06-15",
        heightCm: 152,
        weightKg: 48,
        sex: "female",
        activity: 1.2,
        surplusKcal: -450,
      },
      "2026-12-22"
    )
    expect(res.kcal).toBeGreaterThanOrEqual(1200)
    expect(res.carbsG).toBeGreaterThanOrEqual(50)
  })

  it("maps surplusKcal cleanly into lose, maintain, and gain goal modes", () => {
    expect(getGoalMode(-350)).toBe("lose")
    expect(getGoalMode(0)).toBe("maintain")
    expect(getGoalMode(300)).toBe("gain")
  })

  it("rejects people younger than 18", () => {
    expect(() => calcTarget({ ...input, birthDate: "2009-12-23" }, "2026-12-22")).toThrow("Usia harus 18–80 tahun")
  })

  it("accepts comma decimal weight", () => {
    expect(calcTarget({ ...input, weightKg: "55,5" }, "2026-12-22").proteinG).toBe(100)
  })
})
