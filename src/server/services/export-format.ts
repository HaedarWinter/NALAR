export interface ExportMealRow {
  localDate: string | null
  slot: string
  source: string
  food: string
  portionText: string
  grams: string
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
  quantity: number
}

export interface ExportWeightRow {
  localDate: string
  weightKg: string
}

export function csvEscape(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ""
  let raw = String(value)
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(raw)) {
    raw = `'${raw}`
  }
  if (raw.includes(",") || raw.includes('"') || raw.includes("\n") || raw.includes("\r")) {
    return `"${raw.replace(/"/g, '""')}"`
  }
  return raw
}

export function formatExportCsv(
  mealRows: ExportMealRow[],
  weightRows: ExportWeightRow[]
): string {
  const lines: string[] = []
  lines.push(
    "jenis,tanggal_lokal,slot,sumber,makanan,porsi,gram,kcal,protein_g,karbo_g,lemak_g,jumlah,berat_kg"
  )

  for (const r of mealRows) {
    lines.push(
      [
        "makan",
        r.localDate ?? "",
        r.slot,
        r.source,
        r.food,
        r.portionText,
        r.grams,
        r.kcal,
        r.proteinG,
        r.carbsG,
        r.fatG,
        r.quantity,
        "",
      ]
        .map(csvEscape)
        .join(",")
    )
  }

  for (const w of weightRows) {
    lines.push(
      ["timbang", w.localDate, "", "manual", "", "", "", "", "", "", "", "", w.weightKg]
        .map(csvEscape)
        .join(",")
    )
  }

  return `\uFEFF${lines.join("\n")}`
}
