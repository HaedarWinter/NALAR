import { describe, it, expect } from "vitest"
import { validatePhoto, extractNutritionFromGemini } from "./ai"
import { profileSchema } from "./profile"

describe("validatePhoto", () => {
  // Valid JPEG magic bytes: FF D8 FF
  const validJpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46])
  // Valid PNG magic bytes: 89 50 4E 47
  const validPng = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  // Invalid file (text)
  const invalidText = Uint8Array.from([0x48, 0x65, 0x6c, 0x6c, 0x6f]) // "Hello"

  it("accepts valid JPEG", () => {
    expect(() => validatePhoto(validJpeg, 1000)).not.toThrow()
  })

  it("accepts valid PNG", () => {
    expect(() => validatePhoto(validPng, 1000)).not.toThrow()
  })

  it("rejects invalid magic bytes", () => {
    expect(() => validatePhoto(invalidText, 1000)).toThrow("Format gambar tidak valid")
  })

  it("rejects oversized file", () => {
    expect(() => validatePhoto(validJpeg, 600 * 1024)).toThrow("File terlalu besar")
  })
})

describe("extractNutritionFromGemini", () => {
  it("parses valid JSON response", () => {
    const response = `{
      "items": [
        { "food": "Nasi Putih", "kcal": 130, "proteinG": 2.7, "carbsG": 28, "fatG": 0.3 },
        { "food": "Ayam Goreng", "kcal": 250, "proteinG": 25, "carbsG": 10, "fatG": 12 }
      ]
    }`
    const result = extractNutritionFromGemini(response)
    expect(result).toHaveLength(2)
    expect(result[0].food).toBe("Nasi Putih")
    expect(result[0].kcal).toBe(130)
  })

  it("rejects missing fields", () => {
    const response = `{
      "items": [
        { "food": "Nasi Putih", "kcal": 130 }
      ]
    }`
    expect(() => extractNutritionFromGemini(response)).toThrow("Data nutrisi tidak lengkap")
  })

  it("rejects negative values", () => {
    const response = `{
      "items": [
        { "food": "Nasi Putih", "kcal": -10, "proteinG": 2.7, "carbsG": 28, "fatG": 0.3 }
      ]
    }`
    expect(() => extractNutritionFromGemini(response)).toThrow("Nilai nutrisi tidak valid")
  })
})

describe("profileSchema", () => {
  it("parses valid input without geminiApiKey", () => {
    const input = {
      birthDate: "1995-05-15",
      heightCm: 170,
      weightKg: "70",
      sex: "male",
      activity: 1.55,
      surplusKcal: 300,
      timezone: "Asia/Jakarta",
    }
    const result = profileSchema.parse(input)
    expect(result.geminiApiKey).toBeUndefined()
  })

  it("parses valid input with geminiApiKey", () => {
    const input = {
      birthDate: "1995-05-15",
      heightCm: 170,
      weightKg: "70",
      sex: "male",
      activity: 1.55,
      surplusKcal: 300,
      timezone: "Asia/Jakarta",
      geminiApiKey: "AIzaSy...",
    }
    const result = profileSchema.parse(input)
    expect(result.geminiApiKey).toBe("AIzaSy...")
  })

  it("rejects invalid timezone", () => {
    const input = {
      birthDate: "1995-05-15",
      heightCm: 170,
      weightKg: "70",
      sex: "male",
      activity: 1.55,
      surplusKcal: 300,
      timezone: "Invalid/Zone",
    }
    expect(() => profileSchema.parse(input)).toThrow("Zona waktu tidak valid")
  })
})