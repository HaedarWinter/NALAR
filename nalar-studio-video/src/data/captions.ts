import type { Caption } from "@remotion/captions";

/**
 * Timed Indonesian SaaS launch captions synced to the 22.0s (660f) timeline.
 * Emits standard Remotion Caption[] + SRT artifact on render.
 */
export const NALAR_PROMO_CAPTIONS: Caption[] = [
  // Scene 1 (0.0s - 1.0s)
  { text: "Lagi", startMs: 120, endMs: 420, timestampMs: 250, confidence: 1 },
  { text: " atur", startMs: 420, endMs: 680, timestampMs: 550, confidence: 1 },
  { text: " makan?", startMs: 680, endMs: 1000, timestampMs: 840, confidence: 1, pageBreakAfter: true },

  // Scene 2 (1.0s - 2.7s)
  { text: "Porsi", startMs: 1120, endMs: 1480, timestampMs: 1300, confidence: 1 },
  { text: " rumahan", startMs: 1480, endMs: 1920, timestampMs: 1700, confidence: 1 },
  { text: " sering", startMs: 1920, endMs: 2260, timestampMs: 2090, confidence: 1 },
  { text: " bikin", startMs: 2260, endMs: 2480, timestampMs: 2370, confidence: 1 },
  { text: " menebak.", startMs: 2480, endMs: 2760, timestampMs: 2620, confidence: 1, pageBreakAfter: true },

  // Scene 3 (2.8s - 6.6s)
  { text: "Catatan", startMs: 2850, endMs: 3450, timestampMs: 3150, confidence: 1 },
  { text: " terpencar", startMs: 3450, endMs: 4100, timestampMs: 3780, confidence: 1 },
  { text: " di", startMs: 4100, endMs: 4400, timestampMs: 4250, confidence: 1 },
  { text: " banyak", startMs: 4400, endMs: 5000, timestampMs: 4700, confidence: 1 },
  { text: " tempat.", startMs: 5000, endMs: 6500, timestampMs: 5750, confidence: 1, pageBreakAfter: true },

  // Scene 4 (6.65s - 9.8s)
  { text: "Progres", startMs: 6680, endMs: 7180, timestampMs: 6930, confidence: 1 },
  { text: " melambat,", startMs: 7180, endMs: 7850, timestampMs: 7500, confidence: 1 },
  { text: " target", startMs: 7920, endMs: 8550, timestampMs: 8230, confidence: 1 },
  { text: " pun", startMs: 8550, endMs: 8950, timestampMs: 8750, confidence: 1 },
  { text: " mengabur.", startMs: 8950, endMs: 9700, timestampMs: 9320, confidence: 1, pageBreakAfter: true },

  // Scene 5 (9.8s - 14.5s) — 3D Landing Scroll & Features
  { text: "NALAR", startMs: 9850, endMs: 10500, timestampMs: 10180, confidence: 1 },
  { text: " satukan", startMs: 10500, endMs: 11200, timestampMs: 10850, confidence: 1 },
  { text: " 5", startMs: 11200, endMs: 11500, timestampMs: 11350, confidence: 1 },
  { text: " waktu", startMs: 11500, endMs: 12000, timestampMs: 11750, confidence: 1 },
  { text: " makan", startMs: 12000, endMs: 12550, timestampMs: 12280, confidence: 1 },
  { text: " dan", startMs: 12550, endMs: 12850, timestampMs: 12700, confidence: 1 },
  { text: " target", startMs: 12850, endMs: 13400, timestampMs: 13120, confidence: 1 },
  { text: " harianmu.", startMs: 13400, endMs: 14400, timestampMs: 13900, confidence: 1, pageBreakAfter: true },

  // Scene 6 (14.5s - 18.0s) — SaaS Proof & Offline / Photo / Weigh-in
  { text: "Cari", startMs: 14550, endMs: 15000, timestampMs: 14780, confidence: 1 },
  { text: " offline,", startMs: 15000, endMs: 15600, timestampMs: 15300, confidence: 1 },
  { text: " foto", startMs: 15600, endMs: 16150, timestampMs: 15880, confidence: 1 },
  { text: " piring,", startMs: 16150, endMs: 16750, timestampMs: 16450, confidence: 1 },
  { text: " evaluasi", startMs: 16750, endMs: 17400, timestampMs: 17080, confidence: 1 },
  { text: " mingguan.", startMs: 17400, endMs: 17950, timestampMs: 17680, confidence: 1, pageBreakAfter: true },

  // Scene 7 (18.05s - 20.3s) — Logo Lockup & Demo CTA
  { text: "Coba", startMs: 18100, endMs: 18600, timestampMs: 18350, confidence: 1 },
  { text: " Akun", startMs: 18600, endMs: 19050, timestampMs: 18820, confidence: 1 },
  { text: " Demo", startMs: 19050, endMs: 19550, timestampMs: 19300, confidence: 1 },
  { text: " gratis.", startMs: 19550, endMs: 20250, timestampMs: 19900, confidence: 1, pageBreakAfter: true },
];
