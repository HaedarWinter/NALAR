export const GEMINI_MODELS = [
  {
    id: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash (Cepat & Stabil)",
  },
  {
    id: "gemini-2.5-flash-lite",
    label: "Gemini 2.5 Flash-Lite (Hemat Kuota)",
  },
  {
    id: "gemini-3-flash-preview",
    label: "Gemini 3 Flash Preview",
  },
] as const

export type GeminiModelId = (typeof GEMINI_MODELS)[number]["id"]

export const DEFAULT_GEMINI_MODEL: GeminiModelId = "gemini-2.5-flash"

export function isSupportedGeminiModel(model: string): model is GeminiModelId {
  return GEMINI_MODELS.some((m) => m.id === model)
}
