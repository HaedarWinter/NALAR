export type ProfileInput = {
  birthDate: string
  heightCm: number
  weightKg: number | string
  sex: "male" | "female"
  activity: number
  surplusKcal: 250 | 300 | 500
}

export type Target = { kcal: number; proteinG: number; carbsG: number; fatG: number }

function ageAt(birthDate: string, today: string) {
  const birth = new Date(`${birthDate}T00:00:00Z`)
  const date = new Date(`${today}T00:00:00Z`)
  let age = date.getUTCFullYear() - birth.getUTCFullYear()
  if (date < new Date(Date.UTC(date.getUTCFullYear(), birth.getUTCMonth(), birth.getUTCDate()))) age--
  return age
}

export function calcTarget(profile: ProfileInput, today: string): Target {
  const weight = typeof profile.weightKg === "string" ? Number(profile.weightKg.replace(",", ".")) : profile.weightKg
  const age = ageAt(profile.birthDate, today)
  if (age < 18 || age > 80) throw new Error("Usia harus 18–80 tahun")
  if (profile.heightCm < 120 || profile.heightCm > 230) throw new Error("Tinggi harus 120–230 cm")
  if (weight < 30 || weight > 250) throw new Error("Berat harus 30–250 kg")

  const bmr = 10 * weight + 6.25 * profile.heightCm - 5 * age + (profile.sex === "male" ? 5 : -161)
  const kcal = Math.round((bmr * profile.activity + profile.surplusKcal) / 10) * 10
  const proteinG = Math.round(1.8 * weight)
  const fatG = Math.round(Math.max((kcal * 0.25) / 9, 0.8 * weight))
  const carbsG = Math.round((kcal - proteinG * 4 - fatG * 9) / 4)
  return { kcal, proteinG, carbsG, fatG }
}
