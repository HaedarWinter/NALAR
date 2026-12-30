export function localDate(utc: Date, timezone: string): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
  return formatter.format(utc) // YYYY-MM-DD
}

export function addDaysUtc(yyyyMmDd: string, offsetDays: number): string {
  const [y, m, d] = yyyyMmDd.split("-").map(Number)
  const dt = new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + offsetDays))
  return dt.toISOString().slice(0, 10)
}
