import Constants from "expo-constants";

// Mirrors the web app's src/config/env.ts, adapted for Expo. Client-readable
// values come from EXPO_PUBLIC_* (inlined at build time) with a fallback to the
// `extra` block in app.config.ts. None of these are secret.

type Extra = {
  reviewsApiUrl?: string;
  clerkPublishableKey?: string;
  googleMapsMapId?: string;
  googleMapsMapIdDark?: string;
};

const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

function clean(v: string | undefined): string | undefined {
  const trimmed = v?.trim();
  return trimmed ? trimmed : undefined;
}

export const env = {
  /** Base URL of the deployed reviews/favorites Hono API. Undefined → the
   *  Null services run and writes are disabled. */
  reviewsApiUrl: clean(process.env.EXPO_PUBLIC_REVIEWS_API_URL) ?? clean(extra.reviewsApiUrl),
  /** Clerk publishable key. Undefined → auth UI is hidden, app runs anonymous. */
  clerkPublishableKey:
    clean(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY) ?? clean(extra.clerkPublishableKey),
  /** Native Google Maps key — only read here for diagnostics; the map SDK reads
   *  it from the native build config (app.config.ts), not at runtime. */
  googleMapsApiKey: clean(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY),
  /** Cloud-based Google Maps Map ID (light theme). Same ID the web app uses —
   *  the custom style lives in Google Cloud Console, keyed by this ID. Passed
   *  to <MapView googleMapId> at runtime. Undefined → default Google styling. */
  googleMapsMapId:
    clean(process.env.EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID) ?? clean(extra.googleMapsMapId),
  /** Map ID for the dark theme. Undefined → falls back to googleMapsMapId. */
  googleMapsMapIdDark:
    clean(process.env.EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID_DARK) ?? clean(extra.googleMapsMapIdDark),
} as const;

export type Env = typeof env;
