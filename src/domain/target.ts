export type GoalMode = "lose" | "maintain" | "gain"

export type ProfileInput = {
  birthDate: string
  heightCm: number
  weightKg: number | string
  sex: "male" | "female"
  activity: number
  surplusKcal: number
}

export type Target = { kcal: number; proteinG: number; carbsG: number; fatG: number }

export const GOAL_PRESETS: Record<
  GoalMode,
  {
    label: string
    shortLabel: string
    defaultDelta: number
    rangeLabel: string
    description: string
  }
> = {
  lose: {
    label: "Turun berat badan",
    shortLabel: "Turun berat",
    defaultDelta: -350,
    rangeLabel: "Turun stabil 0,2–0,6 kg/minggu",
    description: "Mengurangi sekitar 350 kkal per hari agar berat turun perlahan dan tetap bertenaga.",
  },
  maintain: {
    label: "Jaga berat stabil",
    shortLabel: "Jaga berat",
    defaultDelta: 0,
    rangeLabel: "Stabil di kisaran ±0,2 kg/minggu",
    description: "Menjaga pola makan seimbang agar berat badan saat ini tetap terjaga.",
  },
  gain: {
    label: "Naik berat & otot",
    shortLabel: "Naik berat",
    defaultDelta: 300,
    rangeLabel: "Naik bersih 0,1–0,5 kg/minggu",
    description: "Menambah sekitar 300 kkal per hari untuk mendukung kenaikan berat dan massa otot.",
  },
}

export function getGoalMode(surplusKcal: number): GoalMode {
  if (surplusKcal < -50) return "lose"
  if (surplusKcal > 50) return "gain"
  return "maintain"
}

function ageAt(birthDate: string, today: string) {
  const birth = new Date(`${birthDate}T00:00:00Z`)
  const date = new Date(`${today}T00:00:00Z`)
  let age = date.getUTCFullYear() - birth.getUTCFullYear()
  if (date < new Date(Date.UTC(date.getUTCFullYear(), birth.getUTCMonth(), birth.getUTCDate()))) age--
  return age
}

export function calcTarget(profile: ProfileInput, today: string): Target {
  const weight =
    typeof profile.weightKg === "string" ? Number(profile.weightKg.replace(",", ".")) : profile.weightKg
  const age = ageAt(profile.birthDate, today)
  if (age < 18 || age > 80) throw new Error("Usia harus 18–80 tahun")
  if (profile.heightCm < 120 || profile.heightCm > 230) throw new Error("Tinggi harus 120–230 cm")
  if (weight < 30 || weight > 250) throw new Error("Berat harus 30–250 kg")

  const bmr = 10 * weight + 6.25 * profile.heightCm - 5 * age + (profile.sex === "male" ? 5 : -161)
  const rawKcal = Math.round((bmr * profile.activity + profile.surplusKcal) / 10) * 10
  const kcal = Math.max(1200, rawKcal)
  const proteinG = Math.round(1.8 * weight)
  const fatG = Math.round(Math.max((kcal * 0.25) / 9, 0.8 * weight))
  const carbsG = Math.max(50, Math.round((kcal - proteinG * 4 - fatG * 9) / 4))
  return { kcal, proteinG, carbsG, fatG }
}
