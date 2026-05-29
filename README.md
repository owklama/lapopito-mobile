# לפטופיטו — Mobile (Expo)

Native iOS + Android app for [laptopito.com](https://laptopito.com) — a Hebrew-first, RTL map of
laptop-friendly places (cafés, libraries, coworking, universities, community spaces) in Tel
Aviv-Yafo. This repo is the **mobile client only**; the backend (reviews + favorites API) and
Postgres DB are already deployed on Railway and shared with the web app.

## Stack

- **Expo SDK 56** + React Native 0.85 + React 19, New Architecture
- **expo-router** — file-based navigation (`src/app/`)
- **NativeWind** (Tailwind) — design tokens ported from the web app's `DESIGN.md`
- **react-native-maps** (Google provider) — the map surface
- **@clerk/clerk-expo** — Google OAuth auth, token persisted in `expo-secure-store`
- **@tanstack/react-query** — server state · **zustand** — UI/filter state · **zod** — validation
- **axios** — talks to the same Hono API as the web app

## What it does (feature parity with web)

Map + list + filters + place detail + community reviews (read/write) + favorites + Clerk sign-in.
Places come from a **bundled `src/data/places.json`** (copied from the web app, Zod-validated at
load). Reviews and favorites come from the deployed Railway API. The dual-score model
(curated Laptopito score + market-normalized Community score) is ported verbatim in
`src/lib/place-scores.ts`.

## Setup

```bash
npm install
cp .env.example .env   # then fill in the values below
npx expo start
```

### Environment (`.env`)

All client vars are `EXPO_PUBLIC_*` (inlined at build time — none are secret):

| Var | Purpose |
| --- | --- |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | Same Clerk app as web. A dev key is pre-filled. |
| `EXPO_PUBLIC_REVIEWS_API_URL` | **Required for reviews/favorites.** The deployed Railway API base URL (e.g. `https://laptopito-api.up.railway.app`). When unset, reviews show "no reviews yet" and writes/favorites are disabled. |
| `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` | **Required for the map on Android.** Must be a NEW key with *Maps SDK for Android* + *Maps SDK for iOS* enabled — the web app's browser key is HTTP-referrer-restricted and will NOT work natively. Baked into the native build via `app.config.ts`. |

> Without a Google Maps key, the map falls back to Apple Maps on iOS (works in the simulator)
> and shows blank tiles on Android. Reviews/favorites still need the Railway URL set.

## Architecture notes

- **Mirrors the web app's seams.** `src/types/`, `src/lib/place-scores.ts`,
  `src/lib/community-score.ts`, `src/lib/opening-hours.ts`, and the `src/services/` data layer
  are direct ports — keep them in sync when the web contract changes.
- **Hebrew copy** lives in `src/i18n/he.ts` (flat object + tiny `t()` helper) rather than full
  i18next — the product is single-language Hebrew.
- **RTL** is forced globally in `src/app/_layout.tsx` via `I18nManager`. Use logical Tailwind
  utilities (`start-*`/`end-*`, `ms-*`/`me-*`), never `left/right`.
- **Auth degrades gracefully.** No Clerk key → app runs anonymously (no sign-in UI, favorites
  off). No API URL → reviews/favorites run in disabled (Null) mode. Same pattern as the web app.

## Building for stores

Use EAS Build (`npx eas build`). The native Google Maps key must be present at build time since
it's compiled into the native project.
