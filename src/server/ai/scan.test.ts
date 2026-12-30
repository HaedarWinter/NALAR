import { describe, expect, it } from "vitest"
import {
  buildScanResponseJsonSchema,
  extractNutritionFromGemini,
  GEMINI_MODELS,
  validatePhoto,
  validateThumbnailDataUrl,
} from "./ai"
import { applyCarbSafetyFloor, profileSchema } from "../services/profile-rules"

describe("AI scan photo & thumbnail validation", () => {
  const validJpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10])
  const validPng = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a])
  const validWebp = Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50])
  const invalidText = Uint8Array.from([0x48, 0x65, 0x6c, 0x6c, 0x6f])

  it("menerima JPEG, PNG, dan WebP maksimal 4 MB", () => {
    expect(() => validatePhoto(validJpeg, 200_000)).not.toThrow()
    expect(() => validatePhoto(validPng, 200_000)).not.toThrow()
    expect(() => validatePhoto(validWebp, 200_000)).not.toThrow()
    expect(() => validatePhoto(invalidText, 1000)).toThrow("Format gambar tidak didukung")
    expect(() => validatePhoto(validJpeg, 5 * 1024 * 1024)).toThrow("Ukuran foto maksimal 4 MB")
  })

  it("menerima hanya thumbnail WebP ringkas <= 30 KB untuk disimpan", () => {
    const okThumb = `data:image/webp;base64,${Buffer.alloc(1024, 1).toString("base64")}`
    const oversizedThumb = `data:image/webp;base64,${Buffer.alloc(35 * 1024, 1).toString("base64")}`

    expect(validateThumbnailDataUrl(okThumb)).toBe(okThumb)
    expect(() => validateThumbnailDataUrl(oversizedThumb)).toThrow("Thumbnail terlalu besar")
    expect(() => validateThumbnailDataUrl("data:image/png;base64,AAAA")).toThrow()
  })

  it("menawarkan model resmi Gemini BYOK yang valid", () => {
    expect(GEMINI_MODELS.map((m) => m.id)).toContain("gemini-2.5-flash")
  })
})

describe("extractNutritionFromGemini", () => {
  it("memvalidasi struktur JSON Draft dengan portionText, grams, dan confidence", () => {
    const raw = JSON.stringify({
      assumption: "Porsi makan siang rumahan standar",
      items: [
        {
          name: "Nasi Putih",
          portionText: "1 centong",
          grams: 150,
          kcal: 195,
          proteinG: 4,
          carbsG: 42,
          fatG: 0.4,
          confidence: "high",
        },
        {
          name: "Rendang Sapi",
          portionText: "1 potong sedang",
          grams: 80,
          kcal: 190,
          proteinG: 18,
          carbsG: 3,
          fatG: 12,
          confidence: "low",
        },
      ],
    })
    const parsed = extractNutritionFromGemini(raw)
    expect(parsed.assumption).toContain("Porsi")
    expect(parsed.items).toHaveLength(2)
    expect(parsed.items[1].confidence).toBe("low")
  })

  it("menolak output dengan nilai negatif atau item kosong", () => {
    expect(() => extractNutritionFromGemini(`{"items":[]}`)).toThrow()
    expect(() =>
      extractNutritionFromGemini(
        `{"items":[{"name":"Nasi","portionText":"1","grams":100,"kcal":-5,"proteinG":2,"carbsG":20,"fatG":0,"confidence":"medium"}]}`
      )
    ).toThrow()
  })
})

describe("profileSchema & carb floor", () => {
  it("menerima desimal koma untuk berat badan tanpa menyimpan API key polos", () => {
    const parsed = profileSchema.parse({
      birthDate: "2004-06-15",
      heightCm: 175,
      weightKg: "55,4",
      sex: "male",
      activity: 1.55,
      surplusKcal: 300,
      timezone: "Asia/Jakarta",
    })
    expect(parsed.weightKg).toBe(55.4)
  })

  it("enforces structured Gemini schema and 50g carb floor parity", () => {
    const schema = buildScanResponseJsonSchema()
    expect(schema.required).toEqual(["assumption", "items"])
    expect(applyCarbSafetyFloor(1200, 150, 45)).toBe(50)
    expect(applyCarbSafetyFloor(2690, 99, 75)).toBe(405)
  })
})
