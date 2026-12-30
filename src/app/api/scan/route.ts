import { and, count, eq, gt } from "drizzle-orm"
import { NextResponse } from "next/server"
import { localDate } from "@/domain/time"
import {
  analyzeFoodPhoto,
  hashImageBuffer,
  scanResultSchema,
  validatePhoto,
} from "@/server/ai/ai"
import { invalidateUserBootstrap } from "@/server/cache"
import { handleApiError } from "@/server/api-error"
import { db } from "@/server/db"
import { scanCache, scanLog } from "@/server/db/schema"
import { getDecryptedAiCredential } from "@/server/services/ai-key"
import { getProfileAndTarget } from "@/server/services/profile"
import { requireVerifiedSession } from "@/server/session"

const DAILY_SCAN_LIMIT = 30

async function getTodayScanCount(userId: string, today: string): Promise<number> {
  const rows = await db
    .select({ value: count() })
    .from(scanLog)
    .where(and(eq(scanLog.userId, userId), eq(scanLog.localDate, today)))
  return Number(rows[0]?.value ?? 0)
}

export async function GET() {
  try {
    const { userId } = await requireVerifiedSession()
    const { profile } = await getProfileAndTarget(userId)
    const today = localDate(new Date(), profile?.timezone ?? "Asia/Jakarta")
    const usedToday = await getTodayScanCount(userId, today)
    return NextResponse.json({
      usedToday,
      limit: DAILY_SCAN_LIMIT,
      remainingToday: Math.max(0, DAILY_SCAN_LIMIT - usedToday),
    })
  } catch (error) {
    return handleApiError(error)
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await requireVerifiedSession()
    const { profile } = await getProfileAndTarget(userId)
    const today = localDate(new Date(), profile?.timezone ?? "Asia/Jakarta")

    const usedToday = await getTodayScanCount(userId, today)
    if (usedToday >= DAILY_SCAN_LIMIT) {
      return NextResponse.json(
        { error: "Batas harian 30 scan foto hari ini sudah tercapai. Gunakan Catat Manual." },
        { status: 429 }
      )
    }

    const credential = await getDecryptedAiCredential(userId)
    if (!credential) {
      return NextResponse.json(
        { error: "API key Gemini belum diisi. Cek di Saya -> API key." },
        { status: 400 }
      )
    }

    const contentType = req.headers.get("content-type") ?? ""
    let bytes: Uint8Array

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData()
      const file = form.get("photo")
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Pilih foto makanan terlebih dahulu" }, { status: 400 })
      }
      bytes = new Uint8Array(await file.arrayBuffer())
    } else {
      const body = await req.json()
      const base64 = typeof body?.photoBase64 === "string" ? body.photoBase64 : ""
      if (!base64) {
        return NextResponse.json({ error: "Data foto tidak ditemukan" }, { status: 400 })
      }
      const cleaned = base64.replace(/^data:image\/[a-zA-Z0-9+]+;base64,/, "")
      bytes = new Uint8Array(Buffer.from(cleaned, "base64"))
    }

    const mimeType = validatePhoto(bytes, bytes.byteLength)
    const cacheKey = `${credential.model}:${hashImageBuffer(bytes)}`

    const cached = await db.query.scanCache.findFirst({
      where: and(eq(scanCache.imageHash, cacheKey), gt(scanCache.expiresAt, new Date())),
    })

    if (cached) {
      const parsedCache = scanResultSchema.safeParse(cached.result)
      if (parsedCache.success) {
        return NextResponse.json({
          draft: parsedCache.data,
          model: credential.model,
          cached: true,
          usedToday,
          limit: DAILY_SCAN_LIMIT,
        })
      }
    }

    const draft = await analyzeFoodPhoto({
      apiKey: credential.apiKey,
      model: credential.model,
      imageBuffer: bytes,
      mimeType,
    })

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
    await db
      .insert(scanCache)
      .values({
        imageHash: cacheKey,
        model: credential.model,
        result: draft,
        expiresAt,
      })
      .onConflictDoUpdate({
        target: scanCache.imageHash,
        set: { result: draft, expiresAt },
      })

    await db.insert(scanLog).values({ userId, localDate: today })
    invalidateUserBootstrap(userId)

    return NextResponse.json({
      draft,
      model: credential.model,
      cached: false,
      usedToday: usedToday + 1,
      limit: DAILY_SCAN_LIMIT,
    })
  } catch (error) {
    return handleApiError(error)
  }
}
