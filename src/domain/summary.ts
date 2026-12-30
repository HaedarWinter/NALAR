import { DEFAULT_SLOT_SPLIT, SLOT_KEYS, type SlotKey, type SlotSplit } from "./slots"

export { DEFAULT_SLOT_SPLIT }
export type { SlotKey, SlotSplit }

export interface SummaryItem {
  food?: string
  kcal: number
  proteinG?: number
  carbsG?: number
  fatG?: number
  quantity?: number
}

export interface MacroTarget {
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
}

export interface NutritionSummary {
  eaten: MacroTarget
  remaining: MacroTarget
  overKcal: number
}

export function sumMacroTotals(items: ReadonlyArray<SummaryItem>): MacroTarget {
  return items.reduce<MacroTarget>(
    (sum, item) => {
      const qty = Math.max(0, item.quantity ?? 1)
      return {
        kcal: sum.kcal + Math.round(item.kcal * qty),
        proteinG: sum.proteinG + Math.round((item.proteinG ?? 0) * qty),
        carbsG: sum.carbsG + Math.round((item.carbsG ?? 0) * qty),
        fatG: sum.fatG + Math.round((item.fatG ?? 0) * qty),
      }
    },
    { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  )
}

export function summarize(items: ReadonlyArray<SummaryItem>, target: MacroTarget): NutritionSummary {
  const eaten = sumMacroTotals(items)

  return {
    eaten,
    remaining: {
      kcal: Math.max(0, target.kcal - eaten.kcal),
      proteinG: Math.max(0, target.proteinG - eaten.proteinG),
      carbsG: Math.max(0, target.carbsG - eaten.carbsG),
      fatG: Math.max(0, target.fatG - eaten.fatG),
    },
    overKcal: Math.max(0, eaten.kcal - target.kcal),
  }
}

export function splitSlots(
  kcalTotal: number,
  split: SlotSplit = DEFAULT_SLOT_SPLIT
): Record<SlotKey, number> {
  const invalid = SLOT_KEYS.some((key) => {
    const pct = split[key]
    return typeof pct !== "number" || Number.isNaN(pct) || pct < 0 || pct > 100
  })
  if (invalid) {
    throw new Error("Persentase slot tidak valid")
  }

  const totalPct = SLOT_KEYS.reduce((sum, key) => sum + split[key], 0)
  if (Math.abs(totalPct - 100) > 0.01) {
    throw new Error("Total pembagian slot harus 100%")
  }

  const result: Record<SlotKey, number> = {
    sarapan: 0,
    camilan_pagi: 0,
    makan_siang: 0,
    camilan_sore: 0,
    makan_malam: 0,
  }

  let allocated = 0
  for (const key of SLOT_KEYS) {
    const val = Math.floor((kcalTotal * split[key]) / 100)
    result[key] = val
    allocated += val
  }

  const remainder = Math.round(kcalTotal) - allocated
  result.makan_siang += remainder

  return result
}
