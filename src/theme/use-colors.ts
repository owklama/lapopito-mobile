import { useThemeStore } from "@/stores/theme-store";
import { categoryTint, palette, type Palette, type Scheme } from "@/theme/colors";
import type { PlaceCategory } from "@/types/place";

/** Current theme's hex palette for inline/icon `color` props (lucide icons,
 *  SVGs, RN style colors) that can't go through a Tailwind className. Re-renders
 *  the calling component when the theme changes. */
export function useColors(): Palette {
  return palette[useThemeStore((s) => s.scheme)];
}

/** Convenience for the raw scheme when a component needs to branch on it
 *  (e.g. StatusBar style, illustration tints). */
export function useScheme(): Scheme {
  return useThemeStore((s) => s.scheme);
}

/** Per-category illustration tint for the current theme. */
export function useCategoryTint(category: PlaceCategory): { bg: string; fg: string } {
  return categoryTint[useThemeStore((s) => s.scheme)][category];
}
