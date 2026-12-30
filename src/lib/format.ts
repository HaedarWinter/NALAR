const idIntFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 })
const idDecFormatter = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function formatKcal(n: number): string {
  return idIntFormatter.format(Math.round(n))
}

export function formatKg(n: number): string {
  return idDecFormatter.format(n)
}

export function formatShortDate(yyyyMmDd: string): string {
  const [y, m, d] = yyyyMmDd.split("-").map(Number)
  if (!y || !m || !d) return yyyyMmDd
  const dt = new Date(Date.UTC(y, m - 1, d))
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(dt)
}

export function shortWeekday(yyyyMmDd: string): { dayName: string; dayNum: string } {
  const [y, m, d] = yyyyMmDd.split("-").map(Number)
  if (!y || !m || !d) return { dayName: "", dayNum: yyyyMmDd }
  const dt = new Date(Date.UTC(y, m - 1, d))
  const dayName = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    timeZone: "UTC",
  }).format(dt)
  return { dayName, dayNum: String(d) }
}

export function parseDecimalKg(input: string): number | null {
  const cleaned = input.trim().replace(",", ".")
  if (!cleaned) return null
  const val = Number(cleaned)
  if (Number.isNaN(val)) return null
  return val
}

export function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0
  return Math.max(0, Math.min(1, val))
}

export function clampRatioPct(ratio: number): number {
  return Math.round(clamp01(ratio) * 100)
}
