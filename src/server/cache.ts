import { revalidateTag } from "next/cache"

export function userBootstrapTag(userId: string): string {
  return `user-bootstrap:${userId}`
}

export function userProfileTag(userId: string): string {
  return `user-profile:${userId}`
}

export function invalidateUserBootstrap(userId: string) {
  try {
    revalidateTag(userBootstrapTag(userId), { expire: 0 })
  } catch {
    // Safe fallback when invoked inside unit tests outside a Next.js request context
  }
}

export function invalidateUserProfile(userId: string) {
  try {
    revalidateTag(userProfileTag(userId), { expire: 0 })
    revalidateTag(userBootstrapTag(userId), { expire: 0 })
  } catch {
    // Safe fallback outside request context
  }
}
