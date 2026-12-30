import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"

export interface EncryptedPayload {
  ciphertext: string
  iv: string
  tag: string
}

function resolveKey(rawKey?: string): Buffer {
  const source = rawKey ?? process.env.ENCRYPTION_KEY
  if (!source) {
    throw new Error("Konfigurasi kunci enkripsi server belum diatur")
  }
  if (/^[0-9a-fA-F]{64}$/.test(source)) {
    return Buffer.from(source, "hex")
  }
  const b64 = Buffer.from(source, "base64")
  if (b64.length === 32) {
    return b64
  }
  return createHash("sha256").update(source).digest()
}

export function encryptSecret(plaintext: string, rawKey?: string): EncryptedPayload {
  const key = resolveKey(rawKey)
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", key, iv)
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()

  return {
    ciphertext: encrypted.toString("base64"),
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
  }
}

export function decryptSecret(payload: EncryptedPayload, rawKey?: string): string {
  const key = resolveKey(rawKey)
  const decipher = createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(payload.iv, "base64")
  )
  decipher.setAuthTag(Buffer.from(payload.tag, "base64"))
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(payload.ciphertext, "base64")),
    decipher.final(),
  ])
  return decrypted.toString("utf8")
}

export function maskKeyLast4(secret: string): string {
  const trimmed = secret.trim()
  if (trimmed.length <= 4) return "****"
  return trimmed.slice(-4)
}
