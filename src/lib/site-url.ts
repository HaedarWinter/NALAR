export interface SiteUrlEnv {
  NEXT_PUBLIC_SITE_URL?: string
  BETTER_AUTH_URL?: string
  VERCEL_PROJECT_PRODUCTION_URL?: string
  VERCEL_URL?: string
  [key: string]: string | undefined
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "")
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function resolveSiteUrl(env: SiteUrlEnv = process.env): string {
  if (env.NEXT_PUBLIC_SITE_URL?.trim()) {
    return normalizeUrl(env.NEXT_PUBLIC_SITE_URL)
  }
  if (env.BETTER_AUTH_URL?.trim()) {
    return normalizeUrl(env.BETTER_AUTH_URL)
  }
  if (env.VERCEL_PROJECT_PRODUCTION_URL?.trim()) {
    return normalizeUrl(env.VERCEL_PROJECT_PRODUCTION_URL)
  }
  if (env.VERCEL_URL?.trim()) {
    return normalizeUrl(env.VERCEL_URL)
  }
  return "http://localhost:3000"
}

export function getSiteUrl(): string {
  return resolveSiteUrl(process.env)
}
