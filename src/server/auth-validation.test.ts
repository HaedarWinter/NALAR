import { describe, expect, it } from "vitest"
import { checkLoginThrottle } from "./auth-validation"

describe("checkLoginThrottle", () => {
  it("allows login when no previous attempt", () => {
    expect(checkLoginThrottle(null)).toBe(true)
  })

  it("rejects login within 1 minute", () => {
    const recent = new Date(Date.now() - 30000)
    expect(checkLoginThrottle(recent)).toBe(false)
  })

  it("allows login after 1 minute", () => {
    const old = new Date(Date.now() - 61000)
    expect(checkLoginThrottle(old)).toBe(true)
  })
})
