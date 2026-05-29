import type { ExpoConfig, ConfigContext } from "expo/config";

// Native Google Maps needs the key baked into the native build (it cannot be
// read from JS at runtime), so we read it here from the environment. The web
// app's browser key is HTTP-referrer-restricted and will NOT work for the
// native SDKs — this must be a key with "Maps SDK for Android" + "Maps SDK for
// iOS" enabled. See README.
const googleMapsApiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "לפטופיטו",
  slug: "laptopito-mobile",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  scheme: "laptopito",
  // The app ships light + dark themes with an in-app toggle. "automatic" lets
  // the in-app preference drive native chrome via Appearance.setColorScheme
  // (see src/stores/theme-store.ts) instead of locking the OS to light.
  userInterfaceStyle: "automatic",
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.laptopito.mobile",
    config: {
      googleMapsApiKey,
    },
    infoPlist: {
      // Hebrew-first product: allow the system to render RTL layouts.
      CFBundleAllowMixedLocalizations: true,
    },
  },
  android: {
    package: "com.laptopito.mobile",
    adaptiveIcon: {
      backgroundColor: "#ffffff",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    config: {
      googleMaps: {
        apiKey: googleMapsApiKey,
      },
    },
    predictiveBackGestureEnabled: false,
  },
  web: {
    output: "static",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    [
      "expo-location",
      {
        locationWhenInUsePermission:
          "לפטופיטו משתמשת במיקום שלך כדי להציג מקומות עבודה קרובים אליך.",
      },
    ],
    [
      "expo-splash-screen",
      {
        backgroundColor: "#ffffff",
        image: "./assets/images/splash-icon.png",
        imageWidth: 120,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    reviewsApiUrl: process.env.EXPO_PUBLIC_REVIEWS_API_URL ?? "",
    clerkPublishableKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "",
    googleMapsMapId: process.env.EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID ?? "",
    googleMapsMapIdDark: process.env.EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID_DARK ?? "",
  },
});
