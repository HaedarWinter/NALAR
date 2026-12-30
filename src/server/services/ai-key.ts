import { eq } from "drizzle-orm"
import { decryptSecret, encryptSecret, maskKeyLast4 } from "../crypto"
import { db } from "../db"
import { aiCredential, profile } from "../db/schema"
import {
  DEFAULT_GEMINI_MODEL,
  isSupportedGeminiModel,
  type GeminiModelId,
} from "../ai/models"

export interface AiCredentialStatus {
  hasKey: boolean
  keyLast4: string | null
  preferredModel: GeminiModelId
}

export async function saveAiKey(
  userId: string,
  rawKey: string,
  preferredModel: GeminiModelId = DEFAULT_GEMINI_MODEL
): Promise<AiCredentialStatus> {
  const trimmed = rawKey.trim()
  if (!trimmed || trimmed.length < 10) {
    throw new Error("Format API key tidak valid")
  }

  const encrypted = encryptSecret(trimmed)
  const keyLast4 = maskKeyLast4(trimmed)

  await db
    .insert(aiCredential)
    .values({
      userId,
      ciphertext: encrypted.ciphertext,
      iv: encrypted.iv,
      tag: encrypted.tag,
      keyLast4,
      preferredModel,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: aiCredential.userId,
      set: {
        ciphertext: encrypted.ciphertext,
        iv: encrypted.iv,
        tag: encrypted.tag,
        keyLast4,
        preferredModel,
        updatedAt: new Date(),
      },
    })

  return {
    hasKey: true,
    keyLast4,
    preferredModel,
  }
}

export async function updatePreferredModel(
  userId: string,
  preferredModel: GeminiModelId
): Promise<AiCredentialStatus> {
  const existing = await db.query.aiCredential.findFirst({
    where: eq(aiCredential.userId, userId),
  })
  if (!existing) {
    return {
      hasKey: false,
      keyLast4: null,
      preferredModel,
    }
  }

  await db
    .update(aiCredential)
    .set({ preferredModel, updatedAt: new Date() })
    .where(eq(aiCredential.userId, userId))

  return {
    hasKey: true,
    keyLast4: existing.keyLast4,
    preferredModel,
  }
}

export async function getAiCredentialStatus(userId: string): Promise<AiCredentialStatus> {
  const cred = await db.query.aiCredential.findFirst({
    where: eq(aiCredential.userId, userId),
  })

  if (cred) {
    return {
      hasKey: true,
      keyLast4: cred.keyLast4,
      preferredModel: isSupportedGeminiModel(cred.preferredModel)
        ? cred.preferredModel
        : DEFAULT_GEMINI_MODEL,
    }
  }

  // Upgrade legacy plaintext column if present from v1 schema
  const legacyProfile = await db.query.profile.findFirst({
    where: eq(profile.userId, userId),
    columns: { geminiApiKey: true },
  })
  if (legacyProfile?.geminiApiKey) {
    const upgraded = await saveAiKey(userId, legacyProfile.geminiApiKey, DEFAULT_GEMINI_MODEL)
    await db
      .update(profile)
      .set({ geminiApiKey: null })
      .where(eq(profile.userId, userId))
    return upgraded
  }

  return {
    hasKey: false,
    keyLast4: null,
    preferredModel: DEFAULT_GEMINI_MODEL,
  }
}

export async function getDecryptedAiCredential(
  userId: string
): Promise<{ apiKey: string; model: GeminiModelId } | null> {
  await getAiCredentialStatus(userId)
  const cred = await db.query.aiCredential.findFirst({
    where: eq(aiCredential.userId, userId),
  })
  if (!cred) return null

  const apiKey = decryptSecret({
    ciphertext: cred.ciphertext,
    iv: cred.iv,
    tag: cred.tag,
  })
  const model = isSupportedGeminiModel(cred.preferredModel)
    ? cred.preferredModel
    : DEFAULT_GEMINI_MODEL
  return { apiKey, model }
}

export async function deleteAiKey(userId: string): Promise<void> {
  await db.delete(aiCredential).where(eq(aiCredential.userId, userId))
  await db
    .update(profile)
    .set({ geminiApiKey: null })
    .where(eq(profile.userId, userId))
}
