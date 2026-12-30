import { createHash } from "node:crypto"
import { GoogleGenAI, Type } from "@google/genai"
import { z } from "zod"
import { DEFAULT_GEMINI_MODEL, GEMINI_MODELS, type GeminiModelId } from "./models"

export { GEMINI_MODELS, DEFAULT_GEMINI_MODEL }
export type { GeminiModelId }

const MAX_PHOTO_BYTES = 4 * 1024 * 1024
const MAX_THUMBNAIL_BYTES = 30 * 1024

export const scannedItemSchema = z.object({
  name: z.string().trim().min(1),
  portionText: z.string().trim().min(1).default("1 porsi"),
  grams: z.coerce.number().min(1).max(5000).default(100),
  kcal: z.coerce.number().min(0).max(5000),
  proteinG: z.coerce.number().min(0).max(500),
  carbsG: z.coerce.number().min(0).max(1000),
  fatG: z.coerce.number().min(0).max(500),
  confidence: z.enum(["high", "medium", "low"]).default("medium"),
})

export const scanResultSchema = z.object({
  assumption: z.string().trim().default("Estimasi porsi standar makanan Indonesia."),
  items: z.array(scannedItemSchema).min(1),
})

export type ScannedDraftItem = z.infer<typeof scannedItemSchema>
export type ScannedDraft = z.infer<typeof scanResultSchema>

export function detectImageMime(buffer: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg"
  }
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png"
  }
  if (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  ) {
    return "image/webp"
  }
  return null
}

export function validatePhoto(buffer: Uint8Array, size: number): "image/jpeg" | "image/png" | "image/webp" {
  const mime = detectImageMime(buffer)
  if (!mime) {
    throw new Error("Format gambar tidak didukung (gunakan JPG, PNG, atau WebP)")
  }
  if (size > MAX_PHOTO_BYTES) {
    throw new Error("Ukuran foto maksimal 4 MB")
  }
  return mime
}

export function validateThumbnailDataUrl(dataUrl?: string | null): string | null {
  if (!dataUrl) return null
  const prefix = "data:image/webp;base64,"
  if (!dataUrl.startsWith(prefix)) {
    throw new Error("Thumbnail harus berformat WebP ringkas")
  }
  const b64 = dataUrl.slice(prefix.length)
  const byteLength = Buffer.from(b64, "base64").length
  if (byteLength > MAX_THUMBNAIL_BYTES) {
    throw new Error("Thumbnail terlalu besar (maksimal 30 KB)")
  }
  return dataUrl
}

export function hashImageBuffer(buffer: Uint8Array): string {
  return createHash("sha256").update(buffer).digest("hex")
}

export function extractNutritionFromGemini(text: string): ScannedDraft {
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) {
    throw new Error("Hasil AI bukan JSON yang valid")
  }
  const raw = JSON.parse(jsonMatch[0])
  const normalized = {
    assumption: typeof raw.assumption === "string" && raw.assumption.trim()
      ? raw.assumption.trim()
      : "Estimasi porsi standar berdasarkan foto.",
    items: Array.isArray(raw.items)
      ? raw.items.map((item: Record<string, unknown>) => ({
          name: item.name ?? item.food,
          portionText: item.portionText ?? item.portion ?? "1 porsi",
          grams: item.grams ?? 100,
          kcal: item.kcal,
          proteinG: item.proteinG,
          carbsG: item.carbsG,
          fatG: item.fatG,
          confidence: item.confidence ?? "medium",
        }))
      : [],
  }

  return scanResultSchema.parse(normalized)
}

const FOOD_PROMPT = `Analisis foto makanan ini untuk pencatatan gizi harian di Indonesia.
Balas HANYA JSON murni sesuai skema berikut tanpa teks tambahan:
{
  "assumption": "Ringkasan asumsi ukuran porsi / cara masak dalam Bahasa Indonesia",
  "items": [
    {
      "name": "Nama makanan spesifik (Bahasa Indonesia)",
      "portionText": "Contoh: 1 centong / 1 potong / 1 mangkok",
      "grams": 150,
      "kcal": 195,
      "proteinG": 4,
      "carbsG": 43,
      "fatG": 1,
      "confidence": "high" | "medium" | "low"
    }
  ]
}
Gunakan angka bulat wajar, tandai confidence "low" jika makanan tersembunyi saus, kuah pekat, atau sulit diperkirakan.`

export function buildScanResponseJsonSchema() {
  return {
    type: Type.OBJECT,
    properties: {
      assumption: { type: Type.STRING },
      items: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            portionText: { type: Type.STRING },
            grams: { type: Type.NUMBER },
            kcal: { type: Type.INTEGER },
            proteinG: { type: Type.INTEGER },
            carbsG: { type: Type.INTEGER },
            fatG: { type: Type.INTEGER },
            confidence: {
              type: Type.STRING,
              enum: ["high", "medium", "low"],
            },
          },
          required: ["name", "portionText", "grams", "kcal", "proteinG", "carbsG", "fatG", "confidence"],
        },
      },
    },
    required: ["assumption", "items"],
  }
}

export async function analyzeFoodPhoto(params: {
  apiKey: string
  model: GeminiModelId
  imageBuffer: Uint8Array
  mimeType: "image/jpeg" | "image/png" | "image/webp"
}): Promise<ScannedDraft> {
  const ai = new GoogleGenAI({ apiKey: params.apiKey })
  const base64Image = Buffer.from(params.imageBuffer).toString("base64")

  let lastError: unknown
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: params.model,
        contents: [
          {
            role: "user",
            parts: [
              { text: FOOD_PROMPT },
              {
                inlineData: {
                  mimeType: params.mimeType,
                  data: base64Image,
                },
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          responseJsonSchema: buildScanResponseJsonSchema(),
          abortSignal: AbortSignal.timeout(30_000),
        },
      })

      const text = response.text ?? ""
      return extractNutritionFromGemini(text)
    } catch (error) {
      lastError = error
    }
  }

  const msg = lastError instanceof Error ? lastError.message : "Gagal menganalisis foto"
  if (msg.includes("401") || msg.includes("403") || msg.toLowerCase().includes("api key")) {
    throw new Error("API key ditolak. Cek di Saya -> API key.")
  }
  if (msg.includes("429") || msg.toLowerCase().includes("quota")) {
    throw new Error("Kuota API key Gemini habis sementara. Coba lagi atau ganti ke Catat Manual.")
  }
  throw new Error("Gagal membaca foto makanan dengan Gemini. Coba ulangi atau catat manual.")
}

export async function testGeminiApiKey(apiKey: string, model: GeminiModelId = DEFAULT_GEMINI_MODEL): Promise<boolean> {
  const ai = new GoogleGenAI({ apiKey })
  const response = await ai.models.generateContent({
    model,
    contents: "Balas OK saja.",
    config: {
      abortSignal: AbortSignal.timeout(15_000),
    },
  })
  return Boolean(response.text)
}
