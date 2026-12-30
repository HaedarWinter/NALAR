import { describe, expect, it } from "vitest"
import { resolveSiteUrl } from "../lib/site-url"
import { isGoogleAuthConfigured } from "../server/auth-validation"
import { assertNotDemoAccount, DEMO_ACCOUNT_EMAIL, isDemoAccountEmail } from "../server/demo-policy"
import { formatExportCsv } from "../server/services/export-format"

describe("production URL, OAuth & demo policies", () => {
  it("resolves canonical URL from explicit env, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL, or localhost", () => {
    expect(
      resolveSiteUrl({
        NEXT_PUBLIC_SITE_URL: "https://nalar.id/",
        BETTER_AUTH_URL: "https://other.vercel.app",
      })
    ).toBe("https://nalar.id")

    expect(
      resolveSiteUrl({
        VERCEL_PROJECT_PRODUCTION_URL: "nalar-app.vercel.app",
      })
    ).toBe("https://nalar-app.vercel.app")

    expect(
      resolveSiteUrl({
        VERCEL_URL: "nalar-git-feat.vercel.app",
      })
    ).toBe("https://nalar-git-feat.vercel.app")

    expect(resolveSiteUrl({})).toBe("http://localhost:3000")
  })

  it("enables Google OAuth button only when real credentials exist", () => {
    expect(isGoogleAuthConfigured({})).toBe(false)
    expect(
      isGoogleAuthConfigured({ GOOGLE_CLIENT_ID: "placeholder", GOOGLE_CLIENT_SECRET: "secret" })
    ).toBe(false)
    expect(
      isGoogleAuthConfigured({
        GOOGLE_CLIENT_ID: "123456.apps.googleusercontent.com",
        GOOGLE_CLIENT_SECRET: "GOCSPX-real-secret",
      })
    ).toBe(true)
  })

  it("identifies Demo Account case-insensitively and blocks destructive mutations", () => {
    expect(isDemoAccountEmail(DEMO_ACCOUNT_EMAIL)).toBe(true)
    expect(isDemoAccountEmail("NALAR.DEMO@EXAMPLE.COM")).toBe(true)
    expect(isDemoAccountEmail("user@example.com")).toBe(false)
    expect(() => assertNotDemoAccount(DEMO_ACCOUNT_EMAIL, "Hapus Akun")).toThrow(
      /DEMO_RESTRICTED:/
    )
    expect(() => assertNotDemoAccount("user@example.com", "Hapus Akun")).not.toThrow()
  })
})

describe("formatExportCsv", () => {
  it("prepends UTF-8 BOM and neutralizes spreadsheet formula-injection prefixes", () => {
    const csv = formatExportCsv(
      [
        {
          localDate: "2026-12-30",
          slot: "sarapan",
          source: "manual",
          food: "=cmd|'/C calc'!A0",
          portionText: "+1 porsi",
          grams: "150",
          kcal: 195,
          proteinG: 4,
          carbsG: 43,
          fatG: 0,
          quantity: 1,
        },
        {
          localDate: "2026-12-30",
          slot: "makan_siang",
          source: "manual",
          food: "@SUM(A1:A2)",
          portionText: "-biasa",
          grams: "100",
          kcal: 200,
          proteinG: 10,
          carbsG: 20,
          fatG: 8,
          quantity: 1,
        },
      ],
      [{ localDate: "2026-12-30", weightKg: "55.4" }]
    )

    expect(csv.startsWith("\uFEFF")).toBe(true)
    expect(csv).toContain("'=cmd|'/C calc'!A0")
    expect(csv).toContain("'+1 porsi")
    expect(csv).toContain("'@SUM(A1:A2)")
    expect(csv).toContain("'-biasa")
    expect(csv).toContain("timbang,2026-12-30,,manual,,,,,,,,,55.4")
  })
})
