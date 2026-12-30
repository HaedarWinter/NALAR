import { zColor } from "@remotion/zod-types";
import { z } from "zod";
import { NALAR_COLORS } from "./theme";

export const nalarPromoSchema = z.object({
  brandName: z.string().min(1).default("NALAR"),
  tagline: z.string().min(1).default("Terukur. Sederhana."),
  watermarkText: z.string().min(1).default("@Haedar."),
  accentColor: zColor().default(NALAR_COLORS.violet),
  leafColor: zColor().default(NALAR_COLORS.leaf),
  showCaptions: z.boolean().default(true),
  showCornerWatermark: z.boolean().default(true),
  enableAudio: z.boolean().default(true),
});

export type NalarPromoProps = z.infer<typeof nalarPromoSchema>;

export const logoStingSchema = z.object({
  brandName: z.string().default("NALAR"),
  subtitle: z.string().default("Nutrisi dan Nalar"),
  watermarkText: z.string().default("@Haedar."),
  darkBackground: z.boolean().default(false),
});

export type LogoStingProps = z.infer<typeof logoStingSchema>;
