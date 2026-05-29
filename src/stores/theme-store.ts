import * as SecureStore from "expo-secure-store";
import { Appearance } from "react-native";
import { create } from "zustand";

import type { Scheme } from "@/theme/colors";

// Persisted light/dark preference. Unlike language, switching theme is instant
// (no reload) — `vars()` in ThemeProvider re-resolves every color token and the
// `useColors()` hook re-renders icon/inline colors. Defaults to light, matching
// the app's original Airbnb-calm identity.
const THEME_KEY = "laptopito.theme";

function readInitial(): Scheme {
  try {
    return SecureStore.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function persist(scheme: Scheme): void {
  try {
    SecureStore.setItem(THEME_KEY, scheme);
  } catch {
    // best-effort
  }
}

// Drive the native appearance too, so OS-rendered chrome (Alerts, the keyboard,
// native modals) matches our in-app theme. Requires userInterfaceStyle:
// "automatic" in app.config.ts.
function applyNative(scheme: Scheme): void {
  Appearance.setColorScheme(scheme);
}

const initialScheme = readInitial();
applyNative(initialScheme);

interface ThemeState {
  scheme: Scheme;
  setScheme: (scheme: Scheme) => void;
  toggle: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  scheme: initialScheme,
  setScheme: (scheme) => {
    persist(scheme);
    applyNative(scheme);
    set({ scheme });
  },
  toggle: () => get().setScheme(get().scheme === "dark" ? "light" : "dark"),
}));
