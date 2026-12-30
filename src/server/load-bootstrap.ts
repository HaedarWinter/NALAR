import { and, count, eq } from "drizzle-orm"
import { cacheLife, cacheTag } from "next/cache"
import { redirect } from "next/navigation"
import { connection } from "next/server"
import { localDate } from "@/domain/time"
import type { BootstrapSnapshot } from "@/lib/offline-db"
import { userBootstrapTag, userProfileTag } from "./cache"
import { db } from "./db"
import { scanLog } from "./db/schema"
import { listFavorites } from "./repos/favorite"
import { getDailyHistory, getRecentDistinctFoods } from "./repos/meal"
import { getWeighInSummary } from "./repos/weigh-in"
import { getAiCredentialStatus } from "./services/ai-key"
import { getProfileAndTarget } from "./services/profile"
import { getSessionUser, type VerifiedSessionUser } from "./session"

async function getCachedProfile(userId: string) {
  "use cache"
  cacheLife("hours")
  cacheTag(userProfileTag(userId))
  return getProfileAndTarget(userId)
}

async function getCachedSnapshotData(
  userId: string,
  today: string,
  name: string,
  email: string
): Promise<BootstrapSnapshot | null> {
  "use cache"
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 })
  cacheTag(userBootstrapTag(userId))

  const { profile, target } = await getCachedProfile(userId)
  if (!profile) return null

  // Single 30-day meal history query derives today's meals AND 7-day trend without duplicate scans
  const [history30d, favorites, recentFoods, aiStatus, scanRows] = await Promise.all([
    getDailyHistory(userId, 30, today),
    listFavorites(userId),
    getRecentDistinctFoods(userId),
    getAiCredentialStatus(userId),
    db
      .select({ value: count() })
      .from(scanLog)
      .where(and(eq(scanLog.userId, userId), eq(scanLog.localDate, today))),
  ])

  const last7 = history30d.days.slice(-7)
  const logged7 = last7.filter((d) => d.hasEntries && d.totalKcal !== null)
  const avg7 =
    logged7.length > 0
      ? Math.round(logged7.reduce((s, d) => s + (d.totalKcal ?? 0), 0) / logged7.length)
      : null

  const weighInSummary = await getWeighInSummary(userId, today, {
    profile,
    target,
    history7d: { averageKcal: avg7, loggedDaysCount: logged7.length },
  })

  const todayMealsList = history30d.mealsInRange
    .filter((m) => m.localDate === today)
    .slice()
    .reverse()
  const todayDayPoint = history30d.days.find((d) => d.date === today)

  return {
    user: {
      id: userId,
      name,
      email,
    },
    today,
    profile,
    target,
    todayMeals: {
      totalKcal: todayDayPoint?.totalKcal ?? 0,
      totalProteinG: todayDayPoint?.proteinG ?? 0,
      totalCarbsG: todayDayPoint?.carbsG ?? 0,
      totalFatG: todayDayPoint?.fatG ?? 0,
      meals: todayMealsList,
    },
    history30d,
    favorites,
    recentFoods,
    weighInSummary,
    aiStatus,
    scansUsedToday: Number(scanRows[0]?.value ?? 0),
    scanLimit: 30,
  }
}

export async function buildBootstrapForUser(
  session: Pick<VerifiedSessionUser, "userId" | "name" | "email">
): Promise<BootstrapSnapshot | null> {
  const { profile } = await getCachedProfile(session.userId)
  if (!profile) return null

  const today = localDate(new Date(), profile.timezone)
  return getCachedSnapshotData(session.userId, today, session.name, session.email)
}

export async function loadAuthenticatedBootstrap(): Promise<BootstrapSnapshot> {
  await connection()
  const session = await getSessionUser()
  if (!session) {
    redirect("/masuk")
  }
  if (!session.inviteVerified) {
    redirect("/mulai")
  }

  const snapshot = await buildBootstrapForUser(session)
  if (!snapshot) {
    redirect("/mulai")
  }
  return snapshot
}
