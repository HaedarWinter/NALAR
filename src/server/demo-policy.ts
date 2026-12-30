export const DEMO_ACCOUNT_EMAIL = "nalar.demo@example.com"
export const DEMO_ACCOUNT_NAME = "Haedar Demo"

export const DEMO_RESTRICTED_PREFIX = "DEMO_RESTRICTED:"

export function isDemoAccountEmail(email?: string | null): boolean {
  if (!email) return false
  return email.trim().toLowerCase() === DEMO_ACCOUNT_EMAIL
}

export function assertNotDemoAccount(
  email?: string | null,
  actionLabel = "Perubahan akun"
): void {
  if (isDemoAccountEmail(email)) {
    throw new Error(
      `${DEMO_RESTRICTED_PREFIX}${actionLabel} dinonaktifkan pada akun demo agar sandbox tetap siap dicoba semua pengunjung.`
    )
  }
}
