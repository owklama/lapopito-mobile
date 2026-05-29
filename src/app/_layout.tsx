import "../global.css";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { Providers } from "@/components/providers";
import { applyInitialDirection, ensureRtlApplied } from "@/i18n";
import { ThemeProvider } from "@/theme/theme-provider";
import { useColors, useScheme } from "@/theme/use-colors";

// Set the native RTL flag to match the persisted language before the first
// render (Hebrew → RTL, English → LTR). `forceRTL` only takes visual effect
// after a reload, so ensureRtlApplied() below reloads once if needed — this is
// what makes the forced direction actually apply on a fresh install.
applyInitialDirection();

export default function RootLayout() {
  useEffect(() => {
    void ensureRtlApplied();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Providers>
          <ThemeProvider>
            <ThemedChrome />
          </ThemeProvider>
        </Providers>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// Navigation chrome that follows the active theme: status-bar content color and
// the navigator's background both flip with light/dark.
function ThemedChrome() {
  const scheme = useScheme();
  const colors = useColors();
  return (
    <>
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.canvas },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="settings" options={{ presentation: "card" }} />
        <Stack.Screen name="place/[slug]" options={{ presentation: "card" }} />
        <Stack.Screen name="review/[slug]" options={{ presentation: "modal" }} />
      </Stack>
    </>
  );
}
