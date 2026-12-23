export function localDate(utc: Date, timezone: string): string {
  const formatter = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" })
  return formatter.format(utc) // YYYY-MM-DD
}
