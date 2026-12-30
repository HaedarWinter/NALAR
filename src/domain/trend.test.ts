import { describe, expect, it } from "vitest"
import { evaluateWeightSuggestion } from "./trend"

describe("evaluateWeightSuggestion (Weekly weigh-in & adjustment)", () => {
  const baseInput = {
    today: "2026-12-30",
    currentTargetKcal: 2690,
    lastTargetUpdatedDate: "2026-12-01",
    avgIntakeRatio7d: 0.96,
  }

  it("mengembalikan insufficient_data jika jumlah timbang < 3 di salah satu jendela 7 hari", () => {
    const res = evaluateWeightSuggestion({
      ...baseInput,
      weighIns: [
        { localDate: "2026-12-29", weightKg: 55.2 },
        { localDate: "2026-12-28", weightKg: 55.1 },
        { localDate: "2026-12-20", weightKg: 55.0 },
        { localDate: "2026-12-19", weightKg: 54.9 },
        { localDate: "2026-12-18", weightKg: 54.9 },
      ],
    })
    expect(res.status).toBe("insufficient_data")
    expect(res.deltaKcal).toBe(0)
  })

  it("tidak menyarankan tambah kalori jika asupan 7 hari < 90% target", () => {
    const res = evaluateWeightSuggestion({
      ...baseInput,
      avgIntakeRatio7d: 0.84,
      weighIns: [
        { localDate: "2026-12-30", weightKg: 55.0 },
        { localDate: "2026-12-28", weightKg: 55.0 },
        { localDate: "2026-12-26", weightKg: 55.0 },
        { localDate: "2026-12-22", weightKg: 55.0 },
        { localDate: "2026-12-20", weightKg: 55.0 },
        { localDate: "2026-12-18", weightKg: 55.0 },
      ],
    })
    expect(res.status).toBe("low_consistency")
    expect(res.deltaKcal).toBe(0)
    expect(res.message).toContain("90%")
  })

  it("mengaktifkan cooldown jika perubahan target terakhir < 14 hari lalu", () => {
    const res = evaluateWeightSuggestion({
      ...baseInput,
      lastTargetUpdatedDate: "2026-12-22",
      weighIns: [
        { localDate: "2026-12-30", weightKg: 55.0 },
        { localDate: "2026-12-28", weightKg: 55.0 },
        { localDate: "2026-12-26", weightKg: 55.0 },
        { localDate: "2026-12-22", weightKg: 55.0 },
        { localDate: "2026-12-20", weightKg: 55.0 },
        { localDate: "2026-12-18", weightKg: 55.0 },
      ],
    })
    expect(res.status).toBe("cooldown")
    expect(res.deltaKcal).toBe(0)
  })

  it("menyarankan +150 kkal jika kenaikan < 0,1 kg/minggu dan syarat terpenuhi", () => {
    const res = evaluateWeightSuggestion({
      ...baseInput,
      weighIns: [
        { localDate: "2026-12-30", weightKg: 55.0 },
        { localDate: "2026-12-28", weightKg: 55.1 },
        { localDate: "2026-12-25", weightKg: 55.0 },
        { localDate: "2026-12-22", weightKg: 55.0 },
        { localDate: "2026-12-20", weightKg: 55.0 },
        { localDate: "2026-12-18", weightKg: 55.0 },
      ],
    })
    expect(res.status).toBe("increase")
    expect(res.deltaKcal).toBe(150)
    expect(res.suggestedTargetKcal).toBe(2840)
  })

  it("menyarankan -150 kkal jika kenaikan > 0,6 kg/minggu", () => {
    const res = evaluateWeightSuggestion({
      ...baseInput,
      weighIns: [
        { localDate: "2026-12-30", weightKg: 56.2 },
        { localDate: "2026-12-28", weightKg: 56.1 },
        { localDate: "2026-12-25", weightKg: 56.0 },
        { localDate: "2026-12-22", weightKg: 55.1 },
        { localDate: "2026-12-20", weightKg: 55.0 },
        { localDate: "2026-12-18", weightKg: 55.0 },
      ],
    })
    expect(res.status).toBe("decrease")
    expect(res.deltaKcal).toBe(-150)
    expect(res.suggestedTargetKcal).toBe(2540)
  })

  it("status on_track bila kenaikan berada di rentang 0,1 - 0,6 kg/minggu", () => {
    const res = evaluateWeightSuggestion({
      ...baseInput,
      weighIns: [
        { localDate: "2026-12-30", weightKg: 55.4 },
        { localDate: "2026-12-28", weightKg: 55.3 },
        { localDate: "2026-12-25", weightKg: 55.3 },
        { localDate: "2026-12-22", weightKg: 55.0 },
        { localDate: "2026-12-20", weightKg: 55.0 },
        { localDate: "2026-12-18", weightKg: 55.0 },
      ],
    })
    expect(res.status).toBe("on_track")
    expect(res.deltaKcal).toBe(0)
  })

  it("mode turun berat menyarankan -150 kkal jika berat stagnan atau naik dan on_track di -0,2..-0,6 kg/minggu", () => {
    const stagnant = evaluateWeightSuggestion({
      ...baseInput,
      goalMode: "lose",
      currentTargetKcal: 1850,
      avgIntakeRatio7d: 0.98,
      weighIns: [
        { localDate: "2026-12-30", weightKg: 68.0 },
        { localDate: "2026-12-28", weightKg: 68.1 },
        { localDate: "2026-12-25", weightKg: 68.0 },
        { localDate: "2026-12-22", weightKg: 68.0 },
        { localDate: "2026-12-20", weightKg: 68.0 },
        { localDate: "2026-12-18", weightKg: 68.0 },
      ],
    })
    expect(stagnant.status).toBe("decrease")
    expect(stagnant.deltaKcal).toBe(-150)

    const steadyLoss = evaluateWeightSuggestion({
      ...baseInput,
      goalMode: "lose",
      currentTargetKcal: 1850,
      weighIns: [
        { localDate: "2026-12-30", weightKg: 67.5 },
        { localDate: "2026-12-28", weightKg: 67.6 },
        { localDate: "2026-12-25", weightKg: 67.7 },
        { localDate: "2026-12-22", weightKg: 68.0 },
        { localDate: "2026-12-20", weightKg: 68.0 },
        { localDate: "2026-12-18", weightKg: 68.0 },
      ],
    })
    expect(steadyLoss.status).toBe("on_track")
  })

  it("mode jaga berat menjaga rentang stabil +-0,2 kg/minggu", () => {
    const res = evaluateWeightSuggestion({
      ...baseInput,
      goalMode: "maintain",
      currentTargetKcal: 2100,
      weighIns: [
        { localDate: "2026-12-30", weightKg: 60.1 },
        { localDate: "2026-12-28", weightKg: 60.0 },
        { localDate: "2026-12-25", weightKg: 60.0 },
        { localDate: "2026-12-22", weightKg: 60.0 },
        { localDate: "2026-12-20", weightKg: 60.0 },
        { localDate: "2026-12-18", weightKg: 60.0 },
      ],
    })
    expect(res.status).toBe("on_track")
    expect(res.deltaKcal).toBe(0)
  })
})
