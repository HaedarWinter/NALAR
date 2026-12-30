import type { FoodEntry } from "../lib/food-catalog"

interface IndexedFood {
  entry: FoodEntry
  normName: string
  tokens: string[]
  priority: number
}

export interface FoodIndex {
  items: IndexedFood[]
}

function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function sourcePriority(source?: FoodEntry["source"]): number {
  if (source === "favorite") return 3
  if (source === "history") return 2
  return 1
}

export function createFoodIndex(entries: FoodEntry[]): FoodIndex {
  const seen = new Set<string>()
  const items: IndexedFood[] = []

  for (const entry of entries) {
    const key = `${entry.source ?? "catalog"}::${entry.id}`
    if (seen.has(key)) continue
    seen.add(key)

    const normName = normalize(entry.name)
    items.push({
      entry,
      normName,
      tokens: normName.split(" ").filter(Boolean),
      priority: sourcePriority(entry.source),
    })
  }

  return { items }
}

export function searchFoods(index: FoodIndex, query: string, limit = 15): FoodEntry[] {
  const q = normalize(query)
  if (!q) {
    return index.items
      .slice()
      .sort((a, b) => b.priority - a.priority)
      .slice(0, limit)
      .map((i) => i.entry)
  }

  const queryTokens = q.split(" ").filter(Boolean)
  const matches: Array<{ entry: FoodEntry; score: number }> = []

  for (const item of index.items) {
    let allTokensMatch = true
    for (const qt of queryTokens) {
      if (!item.normName.includes(qt)) {
        allTokensMatch = false
        break
      }
    }
    if (!allTokensMatch) continue

    let score = item.priority * 100
    if (item.normName === q) score += 80
    else if (item.normName.startsWith(q)) score += 50
    else if (item.tokens.some((t) => t.startsWith(queryTokens[0]))) score += 25

    matches.push({ entry: item.entry, score })
  }

  matches.sort((a, b) => b.score - a.score)
  return matches.slice(0, limit).map((m) => m.entry)
}

export function scaleNutritionByGrams(
  base: { kcal: number; proteinG: number; carbsG: number; fatG: number; grams: number },
  targetGrams: number
) {
  const safeBaseGrams = base.grams > 0 ? base.grams : 100
  const factor = Math.max(0, targetGrams) / safeBaseGrams
  return {
    grams: Math.round(targetGrams * 10) / 10,
    kcal: Math.round(base.kcal * factor),
    proteinG: Math.round(base.proteinG * factor),
    carbsG: Math.round(base.carbsG * factor),
    fatG: Math.round(base.fatG * factor),
  }
}
