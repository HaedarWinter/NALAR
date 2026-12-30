import { getSessionCookie } from "better-auth/cookies"
import { NextRequest, NextResponse } from "next/server"

const PROTECTED_PREFIXES = ["/catat", "/riwayat", "/berat", "/saya", "/mulai"]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  if (!isProtected) {
    return NextResponse.next()
  }

  const sessionCookie = getSessionCookie(request)
  if (!sessionCookie) {
    return NextResponse.redirect(new URL("/masuk", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/catat/:path*", "/riwayat/:path*", "/berat/:path*", "/saya/:path*", "/mulai/:path*"],
}
