import type { GoalMode } from "./target"

export interface WeighInEntry {
  localDate: string
  weightKg: number
}

export type SuggestionStatus =
  | "insufficient_data"
  | "low_consistency"
  | "cooldown"
  | "increase"
  | "decrease"
  | "on_track"

export interface WeightSuggestion {
  status: SuggestionStatus
  goalMode: GoalMode
  deltaKcal: number
  suggestedTargetKcal: number
  currentAvgKg: number | null
  previousAvgKg: number | null
  weeklyChangeKg: number | null
  currentCount: number
  previousCount: number
  daysSinceTargetUpdate: number | null
  message: string
}

function parseUtcDay(yyyyMmDd: string): number {
  const [y, m, d] = yyyyMmDd.split("-").map(Number)
  return Date.UTC(y, (m || 1) - 1, d || 1)
}

function diffDays(a: string, b: string): number {
  return Math.round((parseUtcDay(a) - parseUtcDay(b)) / 86_400_000)
}

function average(nums: number[]): number {
  return nums.reduce((acc, n) => acc + n, 0) / nums.length
}

const GOAL_TREND_RULES: Record<
  GoalMode,
  {
    lowBound: number
    highBound: number
    onTrackMessage: string
    tooLowMessage: string
    tooHighMessage: string
  }
> = {
  gain: {
    lowBound: 0.1,
    highBound: 0.6,
    onTrackMessage: "Tren naik mingguan ideal (0,1 sampai 0,6 kg/minggu). Pertahankan target sekarang.",
    tooLowMessage: "Berat badan naik di bawah 0,1 kg/minggu padahal asupan konsisten. Tambah +150 kkal/hari.",
    tooHighMessage: "Berat naik lebih dari 0,6 kg/minggu. Kurangi -150 kkal/hari agar kenaikan tetap rapi.",
  },
  lose: {
    lowBound: -0.7,
    highBound: -0.15,
    onTrackMessage: "Penurunan berat mingguan pas (-0,15 sampai -0,7 kg/minggu). Pertahankan target sekarang.",
    tooLowMessage: "Penurunan lebih cepat dari -0,7 kg/minggu. Tambah +150 kkal/hari agar tubuh tetap bertenaga.",
    tooHighMessage: "Berat belum turun dalam 2 minggu ini. Kurangi -150 kkal/hari secara bertahap.",
  },
  maintain: {
    lowBound: -0.25,
    highBound: 0.25,
    onTrackMessage: "Berat badan stabil di kisaran ±0,25 kg/minggu. Pertahankan target sekarang.",
    tooLowMessage: "Berat cenderung turun di bawah -0,25 kg/minggu. Tambah +150 kkal/hari agar kembali stabil.",
    tooHighMessage: "Berat cenderung naik di atas +0,25 kg/minggu. Kurangi -150 kkal/hari agar tetap stabil.",
  },
}

export function evaluateWeightSuggestion(params: {
  today: string
  currentTargetKcal: number
  lastTargetUpdatedDate: string | null
  avgIntakeRatio7d: number | null
  weighIns: WeighInEntry[]
  goalMode?: GoalMode
}): WeightSuggestion {
  const goalMode: GoalMode = params.goalMode ?? "gain"
  const currentWindow: number[] = []
  const previousWindow: number[] = []

  for (const row of params.weighIns) {
    const age = diffDays(params.today, row.localDate)
    if (age >= 0 && age <= 6) {
      currentWindow.push(row.weightKg)
    } else if (age >= 7 && age <= 13) {
      previousWindow.push(row.weightKg)
    }
  }

  const currentAvg = currentWindow.length > 0 ? Number(average(currentWindow).toFixed(2)) : null
  const previousAvg = previousWindow.length > 0 ? Number(average(previousWindow).toFixed(2)) : null
  const weeklyChange =
    currentAvg !== null && previousAvg !== null
      ? Number((currentAvg - previousAvg).toFixed(2))
      : null

  const daysSinceUpdate = params.lastTargetUpdatedDate
    ? diffDays(params.today, params.lastTargetUpdatedDate)
    : null

  const buildResult = (
    status: SuggestionStatus,
    deltaKcal: number,
    suggestedTargetKcal: number,
    message: string
  ): WeightSuggestion => ({
    status,
    goalMode,
    deltaKcal,
    suggestedTargetKcal,
    currentAvgKg: currentAvg,
    previousAvgKg: previousAvg,
    weeklyChangeKg: weeklyChange,
    currentCount: currentWindow.length,
    previousCount: previousWindow.length,
    daysSinceTargetUpdate: daysSinceUpdate,
    message,
  })

  if (currentWindow.length < 3 || previousWindow.length < 3 || weeklyChange === null) {
    return buildResult(
      "insufficient_data",
      0,
      params.currentTargetKcal,
      "Catat minimal 3 kali timbang di minggu ini dan minggu lalu agar perkembangannya terbaca."
    )
  }

  if (params.avgIntakeRatio7d !== null && params.avgIntakeRatio7d < 0.9 && goalMode === "gain") {
    return buildResult(
      "low_consistency",
      0,
      params.currentTargetKcal,
      "Fokus penuhi target makan dulu (rata-rata asupan masih di bawah 90% target)."
    )
  }

  if (params.avgIntakeRatio7d !== null && params.avgIntakeRatio7d > 1.1 && goalMode === "lose") {
    return buildResult(
      "low_consistency",
      0,
      params.currentTargetKcal,
      "Fokus mendekati target harian dulu (rata-rata asupan minggu ini masih di atas 110% target)."
    )
  }

  if (daysSinceUpdate !== null && daysSinceUpdate < 14) {
    return buildResult(
      "cooldown",
      0,
      params.currentTargetKcal,
      `Target baru disesuaikan ${daysSinceUpdate} hari lalu. Tunggu minimal 14 hari sebelum mengubah lagi.`
    )
  }

  const rule = GOAL_TREND_RULES[goalMode]
  if (weeklyChange < rule.lowBound) {
    return buildResult(
      "increase",
      150,
      params.currentTargetKcal + 150,
      rule.tooLowMessage
    )
  }

  if (weeklyChange > rule.highBound) {
    return buildResult(
      "decrease",
      -150,
      Math.max(1200, params.currentTargetKcal - 150),
      rule.tooHighMessage
    )
  }

  return buildResult("on_track", 0, params.currentTargetKcal, rule.onTrackMessage)
}
