export const SLOT_KEYS = [
  "sarapan",
  "camilan_pagi",
  "makan_siang",
  "camilan_sore",
  "makan_malam",
] as const

export type SlotKey = (typeof SLOT_KEYS)[number]

export const SLOT_LABELS: Record<SlotKey, string> = {
  sarapan: "Sarapan",
  camilan_pagi: "Camilan pagi",
  makan_siang: "Makan siang",
  camilan_sore: "Camilan sore",
  makan_malam: "Makan malam",
}

export type SlotSplit = Record<SlotKey, number>

export const DEFAULT_SLOT_SPLIT: SlotSplit = {
  sarapan: 25,
  camilan_pagi: 10,
  makan_siang: 30,
  camilan_sore: 10,
  makan_malam: 25,
}

const LEGACY_SLOT_MAP: Record<string, SlotKey> = {
  breakfast: "sarapan",
  morning_snack: "camilan_pagi",
  lunch: "makan_siang",
  snack: "camilan_sore",
  dinner: "makan_malam",
}

export function normalizeSlot(slot: string): SlotKey {
  if ((SLOT_KEYS as readonly string[]).includes(slot)) {
    return slot as SlotKey
  }
  return LEGACY_SLOT_MAP[slot] ?? "makan_siang"
}
