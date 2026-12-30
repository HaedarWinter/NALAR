import { describe, expect, it } from "vitest"
import { summarize, sumMacroTotals, splitSlots, DEFAULT_SLOT_SPLIT } from "./summary"

describe("sumMacroTotals", () => {
  it("mengembalikan 0 saat item kosong dan menjumlahkan sesuai quantity", () => {
    expect(sumMacroTotals([])).toEqual({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 })
    expect(
      sumMacroTotals([
        { kcal: 150, proteinG: 20, carbsG: 10, fatG: 5, quantity: 2 },
        { kcal: 100, proteinG: 5, carbsG: 20, fatG: 0 },
      ])
    ).toEqual({ kcal: 400, proteinG: 45, carbsG: 40, fatG: 10 })
  })
})

describe("summary (5 official slots & non-negative display)", () => {
  it("menjumlahkan kkal dan seluruh makro P/K/L dengan benar", () => {
    const items = [
      { food: "Nasi Putih", kcal: 260, proteinG: 5, carbsG: 56, fatG: 1, quantity: 2 },
      { food: "Dada Ayam", kcal: 330, proteinG: 62, carbsG: 0, fatG: 7, quantity: 1 },
    ]
    const target = { kcal: 2690, proteinG: 99, carbsG: 405, fatG: 75 }
    const result = summarize(items, target)

    expect(result.eaten).toEqual({ kcal: 850, proteinG: 72, carbsG: 112, fatG: 9 })
    expect(result.remaining).toEqual({ kcal: 1840, proteinG: 27, carbsG: 293, fatG: 66 })
    expect(result.overKcal).toBe(0)
  })

  it("jika asupan melebihi target, remaining tidak pernah negatif dan overKcal mencatat kelebihannya", () => {
    const items = [{ food: "Porsi Besar", kcal: 2800, proteinG: 120, carbsG: 350, fatG: 90, quantity: 1 }]
    const target = { kcal: 2690, proteinG: 99, carbsG: 405, fatG: 75 }
    const result = summarize(items, target)

    expect(result.remaining.kcal).toBe(0)
    expect(result.remaining.proteinG).toBe(0)
    expect(result.remaining.fatG).toBe(0)
    expect(result.overKcal).toBe(110)
  })

  it("mengembalikan 0 eaten dan full remaining saat daftar item kosong", () => {
    const target = { kcal: 2690, proteinG: 99, carbsG: 405, fatG: 75 }
    const result = summarize([], target)
    expect(result.eaten).toEqual({ kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 })
    expect(result.remaining).toEqual(target)
    expect(result.overKcal).toBe(0)
  })
})

describe("splitSlots (5 slot resmi NALAR)", () => {
  it("default split 25/10/30/10/25 membagi target tepat sejumlah kcal", () => {
    const split = splitSlots(2690, DEFAULT_SLOT_SPLIT)
    const total =
      split.sarapan +
      split.camilan_pagi +
      split.makan_siang +
      split.camilan_sore +
      split.makan_malam

    expect(total).toBe(2690)
    expect(split.camilan_pagi).toBe(269)
    expect(split.camilan_sore).toBe(269)
    expect(split.makan_siang).toBeGreaterThanOrEqual(807)
  })

  it("sisa pembulatan masuk ke makan_siang agar total persis", () => {
    const split = splitSlots(100, {
      sarapan: 22,
      camilan_pagi: 11,
      makan_siang: 33,
      camilan_sore: 11,
      makan_malam: 23,
    })
    const total =
      split.sarapan +
      split.camilan_pagi +
      split.makan_siang +
      split.camilan_sore +
      split.makan_malam

    expect(total).toBe(100)
  })

  it("menolak persentase slot jika total bukan 100", () => {
    expect(() =>
      splitSlots(2000, {
        sarapan: 30,
        camilan_pagi: 10,
        makan_siang: 30,
        camilan_sore: 10,
        makan_malam: 10,
      })
    ).toThrow("Total pembagian slot harus 100%")
  })

  it("menolak persentase negatif atau di atas 100", () => {
    expect(() =>
      splitSlots(2000, {
        sarapan: -5,
        camilan_pagi: 15,
        makan_siang: 40,
        camilan_sore: 10,
        makan_malam: 40,
      })
    ).toThrow("Persentase slot tidak valid")
  })
})
