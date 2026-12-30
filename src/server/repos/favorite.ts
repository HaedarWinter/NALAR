import { and, desc, eq } from "drizzle-orm"
import { normalizeSlot } from "../../domain/slots"
import { db } from "../db"
import { favorite, type FavoriteItemData } from "../db/schema"

export async function listFavorites(userId: string) {
  return db
    .select({
      id: favorite.id,
      name: favorite.name,
      defaultSlot: favorite.defaultSlot,
      totalKcal: favorite.totalKcal,
      items: favorite.items,
    })
    .from(favorite)
    .where(eq(favorite.userId, userId))
    .orderBy(desc(favorite.createdAt))
}

export async function createFavorite(
  userId: string,
  input: {
    name: string
    defaultSlot: string
    items: FavoriteItemData[]
  }
) {
  if (!userId) throw new Error("Unauthorized")
  const totalKcal = input.items.reduce(
    (sum, it) => sum + Math.round(it.kcal * (it.quantity || 1)),
    0
  )

  const [row] = await db
    .insert(favorite)
    .values({
      userId,
      name: input.name,
      defaultSlot: normalizeSlot(input.defaultSlot),
      totalKcal,
      items: input.items,
    })
    .returning()

  return row
}

export async function deleteFavorite(userId: string, id: string): Promise<boolean> {
  if (!userId) throw new Error("Unauthorized")
  const deleted = await db
    .delete(favorite)
    .where(and(eq(favorite.id, id), eq(favorite.userId, userId)))
    .returning({ id: favorite.id })
  return deleted.length > 0
}
