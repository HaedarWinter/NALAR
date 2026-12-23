export function validatePhoto(buffer: Uint8Array, size: number): void {
  // JPEG: FF D8, PNG: 89 50 4E 47
  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8
  const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47
  if (!isJpeg && !isPng) {
    throw new Error("Format gambar tidak valid")
  }
  if (size > 500 * 1024) {
    throw new Error("File terlalu besar (maks 500KB)")
  }
}

export function base64ToUint8Array(base64: string): Uint8Array {
  const bin = atob(base64.replace(/^data:image\/(jpeg|png);base64,/, ""))
  const len = bin.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i)
  return bytes
}

export async function callGeminiVision(apiKey: string, base64Image: string, prompt: string): Promise<string> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: "image/jpeg", data: base64Image } },
        ],
      }],
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Gemini API error: ${res.status} ${err}`)
  }
  const data = await res.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ""
}

export function extractNutritionFromGemini(text: string): Array<{ food: string; kcal: number; proteinG: number; carbsG: number; fatG: number }> {
  const jsonStr = text.match(/\{[\s\S]*\}/)?.[0] ?? text
  const parsed = JSON.parse(jsonStr)
  if (!parsed.items || !Array.isArray(parsed.items)) {
    throw new Error("Data nutrisi tidak lengkap")
  }
  const items = parsed.items.map((item: Record<string, unknown>) => {
    if (!item.food || !("kcal" in item) || !("proteinG" in item) || !("carbsG" in item) || !("fatG" in item)) {
      throw new Error("Data nutrisi tidak lengkap")
    }
    const kcal = Number(item.kcal)
    const proteinG = Number(item.proteinG)
    const carbsG = Number(item.carbsG)
    const fatG = Number(item.fatG)
    if (kcal < 0 || proteinG < 0 || carbsG < 0 || fatG < 0) {
      throw new Error("Nilai nutrisi tidak valid")
    }
    return {
      food: String(item.food),
      kcal,
      proteinG,
      carbsG,
      fatG,
    }
  })
  return items
}
