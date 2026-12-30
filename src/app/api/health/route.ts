import { sql } from "drizzle-orm"
import { NextResponse } from "next/server"
import { db } from "@/server/db"

export async function GET() {
  try {
    await db.execute(sql`SELECT 1`)
    return NextResponse.json(
      { ok: true, db: "connected", timestamp: new Date().toISOString() },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    )
  } catch {
    return NextResponse.json(
      { ok: false, db: "unreachable" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    )
  }
}
