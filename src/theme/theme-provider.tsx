import { vars } from "nativewind";
import type { ReactNode } from "react";
import { View } from "react-native";

import { useThemeStore } from "@/stores/theme-store";
import { themeVars } from "@/theme/colors";

// Injects the active theme's color tokens as CSS variables for the whole React
// subtree (modals included — they inherit via NativeWind's context, not the
// native view tree). Every `bg-canvas`/`text-ink`/… class resolves against these.
// Swapping `scheme` re-renders with new vars, so theme switching is instant.
export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme = useThemeStore((s) => s.scheme);
  return (
    <View style={vars(themeVars[scheme])} className="flex-1 bg-canvas">
      {children}
    </View>
  );
}
