import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

export const { fontFamily: NALAR_FONT } = loadFont("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
});

export const NALAR_COLORS = {
  ink: "#181A22",
  paper: "#FFFFFF",
  mist: "#F5F6FB",
  line: "#E4E6F0",
  muted: "#585E6E",
  violet: "#6351E2",
  violetDeep: "#4E3CC9",
  lavender: "#ECE7FF",
  leaf: "#3F831B",
  leafDeep: "#2E6810",
  lime: "#BBE95F",
  amber: "#F5C443",
  sky: "#2B84D8",
  coral: "#E2554D",
  tintSky: "#E6F3FF",
  tintAmber: "#FDF5E2",
  tintLime: "#EEFAE5",
  tintCoral: "#FCECEC",
  tintLavender: "#F1EDFF",
  darkCrt: "#080A0F",
  darkOutro: "#0B0C10",
} as const;

export const VIDEO_FPS = 30;

/**
 * Scene durations & transition overlaps synchronized to the 120 BPM WAV soundtrack (22.0s = 660 frames).
 * Total duration = sum(scenes) - sum(transitions) = 720 - 60 = 660 frames (22.00s).
 */
export const TIMELINE = {
  s1Hook: 36,          // 0.00s - 1.20s ("Lagi atur makan?")
  t12: 8,              // whip-zoom overlap
  s2Radar: 60,         // ~0.93s - 2.93s (Sonar radar + "Bingung takarannya.")
  t23: 8,
  s3Ribbon: 126,       // ~2.67s - 6.87s (Bezier path Notes -> Tabel -> Photo burst)
  t34: 8,
  s4ClarityFlip: 100,  // ~6.60s - 9.93s ("Progres melambat." -> dark CRT "Target mengabur.")
  t45: 6,
  s5Scroll3D: 150,     // ~9.73s - 14.73s (3D Three.js Scroll Landing + iPhone + 5 Feature Chips)
  t56: 10,
  s6Workspace: 118,    // ~14.40s - 18.33s (Bento screenshots + 3 stacking pills)
  t67: 10,
  s7LogoReveal: 82,    // ~18.00s - 20.73s (Twin-Leaf draw + "NALAR. Terukur. Sederhana.")
  t78: 10,
  s8Outro: 48,         // ~20.40s - 22.00s (Dark "@Haedar." signature reveal)
} as const;

export const TOTAL_DURATION_FRAMES =
  TIMELINE.s1Hook +
  TIMELINE.s2Radar +
  TIMELINE.s3Ribbon +
  TIMELINE.s4ClarityFlip +
  TIMELINE.s5Scroll3D +
  TIMELINE.s6Workspace +
  TIMELINE.s7LogoReveal +
  TIMELINE.s8Outro -
  (TIMELINE.t12 +
    TIMELINE.t23 +
    TIMELINE.t34 +
    TIMELINE.t45 +
    TIMELINE.t56 +
    TIMELINE.t67 +
    TIMELINE.t78); // = 720 - 60 = 660 frames exact (22.00s)
