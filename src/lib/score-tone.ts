import type { Palette } from "@/theme/colors";

// Threshold-tinted color for a 0–10 value. RN-adapted: the web app returns
// Tailwind class strings, but for inline RN style props we return raw hex from
// the active theme palette. good = emerald, bad = error red, neutral = ink.
export function scoreTone10(value: number, colors: Palette): string {
  if (value >= 8) return colors.toneGood;
  if (value < 4) return colors.toneBad;
  return colors.toneNeutral;
}
