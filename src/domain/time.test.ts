import { describe, expect, it } from "vitest"
import { localDate } from "./time"

describe("localDate", () => {
  it("returns YYYY-MM-DD in user timezone", () => {
    // 2026-12-23 23:00 UTC = 2026-12-24 08:00 Asia/Jakarta
    const utc = new Date("2026-12-23T23:00:00Z")
    expect(localDate(utc, "Asia/Jakarta")).toBe("2026-12-24")
  })

  it("handles midnight edge", () => {
    // 2026-12-23 00:30 UTC = 2026-12-23 07:30 Asia/Jakarta
    const utc = new Date("2026-12-23T00:30:00Z")
    expect(localDate(utc, "Asia/Jakarta")).toBe("2026-12-23")
  })

  it("handles day boundary backward", () => {
    // 2026-12-24 02:00 UTC = 2026-12-23 19:00 America/Los_Angeles
    const utc = new Date("2026-12-24T02:00:00Z")
    expect(localDate(utc, "America/Los_Angeles")).toBe("2026-12-23")
  })
})
