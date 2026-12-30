import { randomUUID } from "node:crypto"
import { hashPassword } from "better-auth/crypto"
import { and, count, eq } from "drizzle-orm"
import { DEFAULT_SLOT_SPLIT, type SlotKey } from "@/domain/slots"
import { calcTarget } from "@/domain/target"
import { addDaysUtc, localDate } from "@/domain/time"
import { db } from "@/server/db"
import {
  account,
  aiCredential,
  favorite,
  meal,
  mealItem,
  profile,
  target,
  user,
  weighIn,
} from "@/server/db/schema"
import { DEMO_ACCOUNT_EMAIL, DEMO_ACCOUNT_NAME } from "@/server/demo-policy"

export function getDemoAccountPassword(): string {
  return process.env.DEMO_ACCOUNT_PASSWORD?.trim() || "NalarDemo2026!"
}

const DEMO_TIMEZONE = "Asia/Jakarta"

const DEMO_PROFILE_INPUT = {
  heightCm: 175,
  weightKg: 54.8,
  birthDate: "2002-05-10",
  sex: "male" as const,
  activity: 1.55,
  surplusKcal: 300,
  timezone: DEMO_TIMEZONE,
}

const DEMO_FAVORITES = [
  {
    name: "Sarapan Telur & Oatmeal",
    defaultSlot: "sarapan" as SlotKey,
    items: [
      {
        food: "Rolled Oats / Oatmeal Kering",
        portionText: "5 sdm (60g)",
        grams: 60,
        kcal: 228,
        proteinG: 8,
        carbsG: 40,
        fatG: 5,
        quantity: 1,
      },
      {
        food: "Telur Ayam Rebus (3 butir)",
        portionText: "3 butir (165g)",
        grams: 165,
        kcal: 234,
        proteinG: 21,
        carbsG: 3,
        fatG: 15,
        quantity: 1,
      },
      {
        food: "Susu UHT Full Cream",
        portionText: "1 kotak (250ml)",
        grams: 250,
        kcal: 160,
        proteinG: 8,
        carbsG: 12,
        fatG: 9,
        quantity: 1,
      },
    ],
  },
  {
    name: "Nasi Padang Ayam Bakar",
    defaultSlot: "makan_siang" as SlotKey,
    items: [
      {
        food: "Nasi Putih (porsi sedang)",
        portionText: "1,5 centong (200g)",
        grams: 200,
        kcal: 260,
        proteinG: 5,
        carbsG: 57,
        fatG: 1,
        quantity: 1,
      },
      {
        food: "Dada Ayam Bakar + Sayur Nangka",
        portionText: "1 potong + sayur (200g)",
        grams: 200,
        kcal: 450,
        proteinG: 35,
        carbsG: 24,
        fatG: 22,
        quantity: 1,
      },
    ],
  },
  {
    name: "Camilan Tempe & Pisang",
    defaultSlot: "camilan_sore" as SlotKey,
    items: [
      {
        food: "Orek Tempe Kecap",
        portionText: "1 porsi (100g)",
        grams: 100,
        kcal: 220,
        proteinG: 14,
        carbsG: 18,
        fatG: 11,
        quantity: 1,
      },
      {
        food: "Pisang Cavendish",
        portionText: "1 buah (120g)",
        grams: 120,
        kcal: 105,
        proteinG: 1,
        carbsG: 27,
        fatG: 0,
        quantity: 1,
      },
    ],
  },
]

const MEAL_TEMPLATES: Array<{
  slot: SlotKey
  hourUtc: number
  food: string
  portionText: string
  grams: number
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
}> = [
  {
    slot: "sarapan",
    hourUtc: 0,
    food: "Oatmeal Susu & 2 Telur Rebus",
    portionText: "1 mangkok + 2 butir",
    grams: 320,
    kcal: 540,
    proteinG: 27,
    carbsG: 66,
    fatG: 17,
  },
  {
    slot: "camilan_pagi",
    hourUtc: 3,
    food: "Pisang & Susu UHT Low Fat",
    portionText: "1 buah + 250ml",
    grams: 360,
    kcal: 280,
    proteinG: 11,
    carbsG: 48,
    fatG: 5,
  },
  {
    slot: "makan_siang",
    hourUtc: 6,
    food: "Nasi Putih & Dada Ayam Bakar",
    portionText: "1 porsi warteg (350g)",
    grams: 350,
    kcal: 710,
    proteinG: 42,
    carbsG: 88,
    fatG: 19,
  },
  {
    slot: "camilan_sore",
    hourUtc: 9,
    food: "Tempe Bacem & Roti Gandum",
    portionText: "2 potong + 2 lembar",
    grams: 160,
    kcal: 365,
    proteinG: 21,
    carbsG: 47,
    fatG: 11,
  },
  {
    slot: "makan_malam",
    hourUtc: 12,
    food: "Nasi Putih, Ikan Kembung & Cah Kangkung",
    portionText: "1 piring lengkap (360g)",
    grams: 360,
    kcal: 640,
    proteinG: 36,
    carbsG: 84,
    fatG: 17,
  },
]

// Offsets from today that are intentionally left unlogged ("tidak dicatat")
const UNLOGGED_OFFSETS = new Set([-5, -10])

const WEIGHT_HISTORY_OFFSETS: Array<{ offset: number; weightKg: number }> = [
  { offset: -13, weightKg: 54.6 },
  { offset: -11, weightKg: 54.7 },
  { offset: -9, weightKg: 54.7 },
  { offset: -8, weightKg: 54.8 },
  { offset: -6, weightKg: 54.7 },
  { offset: -4, weightKg: 54.8 },
  { offset: -2, weightKg: 54.8 },
  { offset: 0, weightKg: 54.8 },
]

async function seedDemoBaseline(userId: string, todayStr: string): Promise<void> {
  const initialTargetDate = addDaysUtc(todayStr, -15)
  const initialTarget = calcTarget(
    {
      birthDate: DEMO_PROFILE_INPUT.birthDate,
      heightCm: DEMO_PROFILE_INPUT.heightCm,
      weightKg: DEMO_PROFILE_INPUT.weightKg,
      sex: DEMO_PROFILE_INPUT.sex,
      activity: DEMO_PROFILE_INPUT.activity,
      surplusKcal: DEMO_PROFILE_INPUT.surplusKcal,
    },
    initialTargetDate
  )

  const favoriteRows = DEMO_FAVORITES.map((fav) => ({
    id: randomUUID(),
    userId,
    name: fav.name,
    defaultSlot: fav.defaultSlot,
    totalKcal: fav.items.reduce((sum, it) => sum + it.kcal * (it.quantity || 1), 0),
    items: fav.items,
  }))

  const mealRows: Array<typeof meal.$inferInsert> = []
  const mealItemRows: Array<typeof mealItem.$inferInsert> = []

  for (let offset = -13; offset <= 0; offset++) {
    if (UNLOGGED_OFFSETS.has(offset)) continue
    const dateStr = addDaysUtc(todayStr, offset)
    // On today (0), log breakfast + morning snack + lunch so user still has dinner & snacks open
    const slotsForDay = offset === 0 ? MEAL_TEMPLATES.slice(0, 3) : MEAL_TEMPLATES

    for (const tpl of slotsForDay) {
      const mealId = randomUUID()
      const [y, m, d] = dateStr.split("-").map(Number)
      const eatenAt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, tpl.hourUtc, 15, 0))
      mealRows.push({
        id: mealId,
        userId,
        clientId: `demo-meal-${dateStr}-${tpl.slot}`,
        eatenAt,
        localDate: dateStr,
        timezone: DEMO_TIMEZONE,
        slot: tpl.slot,
        source: "manual",
        thumbnail: null,
        aiRaw: null,
      })
      mealItemRows.push({
        id: randomUUID(),
        mealId,
        food: tpl.food,
        portionText: tpl.portionText,
        grams: String(tpl.grams),
        kcal: tpl.kcal,
        proteinG: tpl.proteinG,
        carbsG: tpl.carbsG,
        fatG: tpl.fatG,
        confidence: "high",
        quantity: 1,
      })
    }
  }

  const weighInRows: Array<typeof weighIn.$inferInsert> = WEIGHT_HISTORY_OFFSETS.map((entry) => {
    const dateStr = addDaysUtc(todayStr, entry.offset)
    const [y, m, d] = dateStr.split("-").map(Number)
    return {
      id: randomUUID(),
      userId,
      clientId: `demo-weight-${dateStr}`,
      localDate: dateStr,
      weightKg: entry.weightKg.toFixed(1),
      recordedAt: new Date(Date.UTC(y, (m || 1) - 1, d || 1, 0, 0, 0)),
    }
  })

  await db.batch([
    db
      .insert(profile)
      .values({
        userId,
        heightCm: DEMO_PROFILE_INPUT.heightCm,
        startWeightKg: DEMO_PROFILE_INPUT.weightKg.toFixed(1),
        birthDate: DEMO_PROFILE_INPUT.birthDate,
        sex: DEMO_PROFILE_INPUT.sex,
        activity: String(DEMO_PROFILE_INPUT.activity),
        surplusKcal: DEMO_PROFILE_INPUT.surplusKcal,
        timezone: DEMO_TIMEZONE,
        slotSplit: DEFAULT_SLOT_SPLIT,
        geminiApiKey: null,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: profile.userId,
        set: {
          heightCm: DEMO_PROFILE_INPUT.heightCm,
          startWeightKg: DEMO_PROFILE_INPUT.weightKg.toFixed(1),
          birthDate: DEMO_PROFILE_INPUT.birthDate,
          sex: DEMO_PROFILE_INPUT.sex,
          activity: String(DEMO_PROFILE_INPUT.activity),
          surplusKcal: DEMO_PROFILE_INPUT.surplusKcal,
          timezone: DEMO_TIMEZONE,
          slotSplit: DEFAULT_SLOT_SPLIT,
          updatedAt: new Date(),
        },
      }),
    db.insert(target).values({
      id: randomUUID(),
      userId,
      effectiveDate: initialTargetDate,
      ...initialTarget,
      source: "profile",
      reason: "Target awal akun demo",
    }),
    db.insert(favorite).values(favoriteRows),
    db.insert(meal).values(mealRows).onConflictDoNothing(),
    db.insert(mealItem).values(mealItemRows),
    db.insert(weighIn).values(weighInRows).onConflictDoNothing(),
  ])
}

export async function ensureDemoAccountSeeded(todayOverride?: string): Promise<{
  userId: string
  email: string
}> {
  const todayStr = todayOverride ?? localDate(new Date(), DEMO_TIMEZONE)
  const demoPassword = getDemoAccountPassword()

  let existingUser = await db.query.user.findFirst({
    where: eq(user.email, DEMO_ACCOUNT_EMAIL),
  })

  if (!existingUser) {
    const newId = randomUUID()
    const passwordHash = await hashPassword(demoPassword)
    const now = new Date()

    await db.batch([
      db
        .insert(user)
        .values({
          id: newId,
          name: DEMO_ACCOUNT_NAME,
          email: DEMO_ACCOUNT_EMAIL,
          emailVerified: true,
          inviteCode: "",
          inviteVerified: true,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing(),
      db.insert(account).values({
        id: randomUUID(),
        accountId: newId,
        providerId: "credential",
        userId: newId,
        password: passwordHash,
        createdAt: now,
        updatedAt: now,
      }),
    ])

    existingUser = await db.query.user.findFirst({
      where: eq(user.email, DEMO_ACCOUNT_EMAIL),
    })
  } else {
    // Ensure credential password matches DEMO_ACCOUNT_PASSWORD & user is inviteVerified
    const credAccount = await db.query.account.findFirst({
      where: and(
        eq(account.userId, existingUser.id),
        eq(account.providerId, "credential")
      ),
    })
    if (!existingUser.inviteVerified) {
      await db
        .update(user)
        .set({ inviteVerified: true, updatedAt: new Date() })
        .where(eq(user.id, existingUser.id))
    }
    if (!credAccount) {
      const passwordHash = await hashPassword(demoPassword)
      await db.insert(account).values({
        id: randomUUID(),
        accountId: existingUser.id,
        providerId: "credential",
        userId: existingUser.id,
        password: passwordHash,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }
  }

  if (!existingUser) {
    throw new Error("Gagal menyiapkan akun demo")
  }

  const [existingProfile, mealCountRows, weighInCountRows] = await Promise.all([
    db.query.profile.findFirst({ where: eq(profile.userId, existingUser.id) }),
    db.select({ value: count() }).from(meal).where(eq(meal.userId, existingUser.id)),
    db.select({ value: count() }).from(weighIn).where(eq(weighIn.userId, existingUser.id)),
  ])

  const mealCount = Number(mealCountRows[0]?.value ?? 0)
  const weighInCount = Number(weighInCountRows[0]?.value ?? 0)

  if (!existingProfile || mealCount === 0 || weighInCount < 3) {
    await resetDemoAccount(existingUser.id, todayStr)
  }

  return {
    userId: existingUser.id,
    email: existingUser.email,
  }
}

export async function resetDemoAccount(
  userId: string,
  todayOverride?: string
): Promise<void> {
  const todayStr = todayOverride ?? localDate(new Date(), DEMO_TIMEZONE)

  await db.batch([
    db.delete(meal).where(eq(meal.userId, userId)),
    db.delete(favorite).where(eq(favorite.userId, userId)),
    db.delete(weighIn).where(eq(weighIn.userId, userId)),
    db.delete(target).where(eq(target.userId, userId)),
    db.delete(aiCredential).where(eq(aiCredential.userId, userId)),
  ])

  await seedDemoBaseline(userId, todayStr)
}
