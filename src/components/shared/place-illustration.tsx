import { View } from "react-native";

import { categoryIcon } from "@/lib/category-icon";
import { useCategoryTint } from "@/theme/use-colors";
import type { PlaceCategory } from "@/types/place";

// The web app uses hand-drawn SVG illustrations; the data carries no photo URLs,
// so on mobile we stand in with a clean tinted block + the category glyph. Tints
// are theme-aware (warm pastels in light, deep tints in dark — see
// src/theme/colors.ts) so the card reads as Airbnb-calm in both modes.
export function PlaceIllustration({
  category,
  size = 80,
  rounded = "rounded-md",
  fullWidth = false,
}: {
  category: PlaceCategory;
  size?: number;
  rounded?: string;
  // Hero usage: stretch edge-to-edge with `size` as the fixed height.
  fullWidth?: boolean;
}) {
  const Icon = categoryIcon[category];
  const tint = useCategoryTint(category);
  return (
    <View
      className={`items-center justify-center overflow-hidden ${fullWidth ? "w-full" : ""} ${rounded}`}
      style={{ ...(fullWidth ? {} : { width: size }), height: size, backgroundColor: tint.bg }}
    >
      <Icon size={size * 0.4} color={tint.fg} strokeWidth={1.75} />
    </View>
  );
}
