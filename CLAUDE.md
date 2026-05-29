# CLAUDE.md — Laptopito Mobile

Operational guide for the Expo mobile app. This is the **mobile client** for laptopito.com; the
backend lives in the sibling web repo (`../laptopito/server/`) and is deployed on Railway.

## Visual identity — non-negotiable

**Looks and feels like an Airbnb app.** A single accent of Airbnb Rausch red (`#ff385c`), soft
generous rounding, photography/whitespace-led hierarchy. No secondary brand color, no neon. Rausch
is the only voltage — use it only for primary CTAs, the brand/save accent, and active indicators.

- **Light + dark themes.** Both are supported (user toggle in Account). Light is the original
  white-canvas identity; dark is a near-black canvas with Rausch still the only accent. Color
  tokens are CSS-variable-backed in `tailwind.config.js`, with both palettes defined in
  `src/theme/colors.ts` and light defaults in `src/global.css`. `ThemeProvider`
  (`src/theme/theme-provider.tsx`) injects the active palette via NativeWind `vars()`; the
  `useThemeStore` zustand store holds the persisted preference.
- **Reuse the named tokens** (`primary`, `ink`, `muted`, `hairline`, `canvas`, `rounded-md`, …)
  via `className` — never ad-hoc hexes. For inline/icon `color` props that can't use a class
  (lucide icons, SVGs, RN style colors), read theme-aware hexes from the `useColors()` hook
  (`src/theme/use-colors.ts`) — do not hard-code hexes. The active-on-`bg-ink` surfaces take
  `text-canvas`/`colors.canvas` so they invert correctly in dark mode.
- The honey-gradient rating star (`LaptopitoStar`) and the Google "G" mark are the only
  intentionally static multicolor glyphs — they stay identical across themes.

## Hebrew-first / bilingual — RTL/LTR

- **Hebrew + English.** Hebrew is the default and canonical key set (`src/i18n/he.ts`, `as const`);
  English (`src/i18n/en.ts`) is typed as `Translations` so it can't drift out of parity. Add
  strings to **both** files and read them via `t("dot.path", { vars })` from `@/i18n`. The active
  language is resolved at runtime by `src/i18n/index.ts`.
- **Language toggle lives in Account** and calls `changeLanguage()`. Hebrew⇄English also flips
  RTL⇄LTR, which requires a native reload (`reloadAppAsync`) — `changeLanguage` and the boot-time
  `ensureRtlApplied()` in `_layout.tsx` orchestrate this. Direction is set from the persisted
  language via `applyInitialDirection()`.
- Use **logical** Tailwind utilities only — `start-*`/`end-*`, `ms-*`/`me-*`, `border-s`/`border-e`.
  Never `left-*`/`right-*`/`ml-*`/`mr-*`. For `TextInput`s set
  `textAlign: I18nManager.isRTL ? "right" : "left"` (never a hard-coded `"right"`, which breaks LTR).

## Architecture

```
src/
  app/            # expo-router screens: (tabs)/{index,list,saved,account}, place/[slug], review/[slug]
  components/     # providers.tsx + shared/ UI building blocks
  config/env.ts   # EXPO_PUBLIC_* + app.config.ts `extra`
  hooks/          # React Query data hooks (ported from web)
  i18n/           # he.ts + en.ts strings; index.ts = t() engine + language/RTL switching
  lib/            # scoring, opening-hours, enums, cn, token-cache (mostly ported verbatim)
  services/       # places (bundled JSON) + reviews/favorites (Railway API via axios)
  stores/         # zustand: filters-store + theme-store (light/dark preference)
  theme/          # colors.ts (palettes + vars), theme-provider.tsx, use-colors.ts hook
  types/          # zod schemas — IDENTICAL to web app's src/types
  data/places.json # bundled catalog (copied from web app)
```

- **Ported-verbatim files** (`types/*`, `lib/place-scores.ts`, `lib/community-score.ts`,
  `lib/opening-hours.ts`, `services/*`): when the web app's data contract changes, re-port these
  rather than diverging. The only edits made on import were `import.meta.env.DEV` → `__DEV__`.
- **Data layer is abstracted** — UI reads from `@/hooks/*`, never from `places.json` or axios
  directly. Reviews + favorites degrade to Null sources when `EXPO_PUBLIC_REVIEWS_API_URL` is
  unset; auth degrades to anonymous when there's no Clerk key. Gate write affordances behind
  `canFavorite` / `reviewsService.enabled` / `useAuthSafe().isSignedIn`.

## Conventions

- **All files kebab-case**; React component names PascalCase inside.
- **Path alias** `@/` → `src/`.
- **Styling** via NativeWind `className` with themed tokens. Use inline `style` only for dynamic
  values (theme-aware hexes from `useColors()`, safe-area insets).

## Do not

- Do not add UGC beyond the scoped review fields (per-axis 0–10 + optional ≤400-char Hebrew note).
- Do not hard-code color hexes in components — use themed tokens (`className`) or `useColors()`.
- Do not add a new string in only one locale — `he.ts` and `en.ts` must stay in parity.
- Do not commit a real Railway URL or live key into `.env.example` (it stays blank/documented).
- Do not edit files in the sibling `../laptopito/` web repo from this project.

## Commands

```bash
npx expo start            # dev server (press i / a for simulators)
npx tsc --noEmit          # typecheck
npx expo export --platform ios --output-dir /tmp/x   # validate the Metro bundle
```
