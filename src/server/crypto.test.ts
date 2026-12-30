import { describe, expect, it } from "vitest"
import { encryptSecret, decryptSecret, maskKeyLast4 } from "./crypto"

describe("AES-256-GCM BYOK encryption", () => {
  const testHexKey = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"

  it("mengenkripsi dan mendekripsi API key dengan IV acak unik setiap kali", () => {
    const secret = "AIzaSyExampleSecretKey12345"
    const a = encryptSecret(secret, testHexKey)
    const b = encryptSecret(secret, testHexKey)

    expect(a.ciphertext).not.toBe(b.ciphertext)
    expect(a.iv).not.toBe(b.iv)
    expect(a.ciphertext).not.toContain("AIzaSy")
    expect(decryptSecret(a, testHexKey)).toBe(secret)
    expect(decryptSecret(b, testHexKey)).toBe(secret)
  })

  it("gagal mendekripsi jika ciphertext atau auth tag dimanipulasi", () => {
    const enc = encryptSecret("AIzaSyValidKey", testHexKey)
    expect(() =>
      decryptSecret({ ...enc, tag: "00".repeat(16) }, testHexKey)
    ).toThrow()
  })

  it("mengekstrak 4 karakter terakhir tanpa membocorkan kunci utuh", () => {
    expect(maskKeyLast4("AIzaSyAbCdEf9876")).toBe("9876")
  })
})
