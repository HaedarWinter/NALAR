import { NextResponse } from "next/server"
import { z } from "zod"
import { testGeminiApiKey } from "@/server/ai/ai"
import { GEMINI_MODELS, isSupportedGeminiModel } from "@/server/ai/models"
import { invalidateUserBootstrap } from "@/server/cache"
import { handleApiError } from "@/server/api-error"
import { assertNotDemoAccount } from "@/server/demo-policy"
import {
  deleteAiKey,
  getAiCredentialStatus,
  saveAiKey,
  updatePreferredModel,
} from "@/server/services/ai-key"
import { requireVerifiedSession } from "@/server/session"

const saveKeySchema = z.object({
  apiKey: z.string().trim().min(10, { error: "API key terlalu pendek" }).optional(),
  preferredModel: z
    .string()
    .refine(isSupportedGeminiModel, { message: "Model Gemini tidak dikenal" })
    .optional(),
  testConnection: z.boolean().optional(),
})

export async function GET() {
  try {
    const { userId } = await requireVerifiedSession()
    const status = await getAiCredentialStatus(userId)
    return NextResponse.json({ ...status, models: GEMINI_MODELS })
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: Request) {
  try {
    const { userId, email } = await requireVerifiedSession()
    assertNotDemoAccount(email, "Pengaturan Kunci Gemini")
    const body = await req.json()
    const parsed = saveKeySchema.parse(body)

    if (parsed.apiKey) {
      if (parsed.testConnection) {
        try {
          await testGeminiApiKey(parsed.apiKey, parsed.preferredModel)
        } catch {
          return NextResponse.json(
            { error: "API key ditolak oleh Gemini. Periksa kembali di Google AI Studio." },
            { status: 400 }
          )
        }
      }
      const status = await saveAiKey(userId, parsed.apiKey, parsed.preferredModel)
      invalidateUserBootstrap(userId)
      return NextResponse.json(status)
    }

    if (parsed.preferredModel) {
      const status = await updatePreferredModel(userId, parsed.preferredModel)
      invalidateUserBootstrap(userId)
      return NextResponse.json(status)
    }

    return NextResponse.json({ error: "Tidak ada perubahan untuk disimpan" }, { status: 400 })
  } catch (error) {
    return handleApiError(error)
  }
}

export async function DELETE() {
  try {
    const { userId, email } = await requireVerifiedSession()
    assertNotDemoAccount(email, "Hapus Kunci Gemini")
    await deleteAiKey(userId)
    invalidateUserBootstrap(userId)
    return NextResponse.json({ hasKey: false, keyLast4: null })
  } catch (error) {
    return handleApiError(error)
  }
}
