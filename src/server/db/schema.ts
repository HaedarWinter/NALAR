import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core"
import { DEFAULT_SLOT_SPLIT, type SlotKey, type SlotSplit } from "../../domain/slots"

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  inviteCode: text("invite_code").notNull().default(""),
  inviteVerified: boolean("invite_verified").notNull().default(false),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
})

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
})

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
})

export const profile = pgTable("profile", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  heightCm: integer("height_cm").notNull(),
  startWeightKg: numeric("start_weight_kg", { precision: 5, scale: 1 }).notNull(),
  birthDate: text("birth_date").notNull(),
  sex: text("sex").notNull(),
  activity: numeric("activity", { precision: 4, scale: 3 }).notNull(),
  surplusKcal: integer("surplus_kcal").notNull(),
  timezone: text("timezone").notNull(),
  slotSplit: jsonb("slot_split").$type<SlotSplit>().notNull().default(DEFAULT_SLOT_SPLIT),
  geminiApiKey: text("gemini_api_key"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const aiCredential = pgTable("ai_credential", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  ciphertext: text("ciphertext").notNull(),
  iv: text("iv").notNull(),
  tag: text("tag").notNull(),
  keyLast4: text("key_last4").notNull(),
  preferredModel: text("preferred_model").notNull().default("gemini-2.5-flash"),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
})

export const target = pgTable(
  "target",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    effectiveDate: text("effective_date").notNull(),
    kcal: integer("kcal").notNull(),
    proteinG: integer("protein_g").notNull(),
    carbsG: integer("carbs_g").notNull(),
    fatG: integer("fat_g").notNull(),
    source: text("source").notNull(),
    reason: text("reason"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("target_user_date_idx").on(table.userId, table.effectiveDate)]
)

export const meal = pgTable(
  "meal",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    clientId: text("client_id"),
    eatenAt: timestamp("eaten_at").notNull(),
    localDate: text("local_date"),
    timezone: text("timezone").notNull(),
    slot: text("slot").notNull(),
    source: text("source").notNull(),
    thumbnail: text("thumbnail"),
    aiRaw: jsonb("ai_raw").$type<{ assumption?: string; model?: string } | null>(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("meal_user_date_idx").on(table.userId, table.localDate),
    uniqueIndex("meal_user_client_idx").on(table.userId, table.clientId),
  ]
)

export const mealItem = pgTable(
  "meal_item",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    mealId: text("meal_id")
      .notNull()
      .references(() => meal.id, { onDelete: "cascade" }),
    food: text("food").notNull(),
    portionText: text("portion_text").notNull().default("1 porsi"),
    grams: numeric("grams", { precision: 7, scale: 1 }).notNull().default("100"),
    kcal: integer("kcal").notNull(),
    proteinG: integer("protein_g").notNull(),
    carbsG: integer("carbs_g").notNull(),
    fatG: integer("fat_g").notNull(),
    confidence: text("confidence").notNull().default("high"),
    quantity: integer("quantity").notNull().default(1),
  },
  (table) => [index("meal_item_meal_idx").on(table.mealId)]
)

export type FavoriteItemData = {
  food: string
  portionText: string
  grams: number
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
  quantity: number
}

export const favorite = pgTable(
  "favorite",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    defaultSlot: text("default_slot").$type<SlotKey>().notNull().default("makan_siang"),
    totalKcal: integer("total_kcal").notNull(),
    items: jsonb("items").$type<FavoriteItemData[]>().notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("favorite_user_idx").on(table.userId)]
)

export const weighIn = pgTable(
  "weigh_in",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    clientId: text("client_id").notNull(),
    localDate: text("local_date").notNull(),
    weightKg: numeric("weight_kg", { precision: 5, scale: 1 }).notNull(),
    recordedAt: timestamp("recorded_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("weigh_in_user_date_idx").on(table.userId, table.localDate),
    uniqueIndex("weigh_in_user_client_idx").on(table.userId, table.clientId),
  ]
)

export const scanCache = pgTable("scan_cache", {
  imageHash: text("image_hash").primaryKey(),
  model: text("model").notNull(),
  result: jsonb("result").$type<unknown>().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
})

export const scanLog = pgTable(
  "scan_log",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    localDate: text("local_date").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("scan_log_user_date_idx").on(table.userId, table.localDate)]
)
