import type { PlaceCategory } from "@/types/place";

// Single source of truth for both themes. The light palette is the original
// Airbnb-calm identity (white canvas, Rausch #ff385c voltage, ink/muted greys);
// the dark palette keeps Rausch as the only accent against a near-black canvas.
//
// Two consumers read from here:
//  • `themeVars` feeds NativeWind `vars()` so every `bg-canvas`/`text-ink`/…
//    class resolves per-theme (see theme-provider.tsx + tailwind.config.js).
//  • `palette` feeds the `useColors()` hook for the inline/icon `color` props
//    that can't go through className (lucide icons, SVGs, RN style colors).
export type Scheme = "light" | "dark";

export interface Palette {
  primary: string;
  primaryActive: string;
  primaryDisabled: string;
  errorText: string;
  ink: string;
  body: string;
  muted: string;
  mutedSoft: string;
  hairline: string;
  hairlineSoft: string;
  borderStrong: string;
  canvas: string;
  surfaceSoft: string;
  surfaceCard: string;
  surfaceStrong: string;
  onPrimary: string;
  legalLink: string;
  star: string;
  // Opening-status + 0–10 score tones (inline only).
  statusOpen: string;
  statusClosed: string;
  statusSoon: string;
  statusUnknown: string;
  toneGood: string;
  toneBad: string;
  toneNeutral: string;
}

export const palette: Record<Scheme, Palette> = {
  light: {
    primary: "#ff385c",
    primaryActive: "#e00b41",
    primaryDisabled: "#ffd1da",
    errorText: "#c13515",
    ink: "#222222",
    body: "#3f3f3f",
    muted: "#6a6a6a",
    mutedSoft: "#929292",
    hairline: "#dddddd",
    hairlineSoft: "#ebebeb",
    borderStrong: "#c1c1c1",
    canvas: "#ffffff",
    surfaceSoft: "#f7f7f7",
    surfaceCard: "#ffffff",
    surfaceStrong: "#f2f2f2",
    onPrimary: "#ffffff",
    legalLink: "#428bff",
    star: "#222222",
    statusOpen: "#047857",
    statusClosed: "#c13515",
    statusSoon: "#b45309",
    statusUnknown: "#6a6a6a",
    toneGood: "#047857",
    toneBad: "#c13515",
    toneNeutral: "#222222",
  },
  dark: {
    primary: "#ff385c",
    primaryActive: "#ff5c79",
    primaryDisabled: "#5c2230",
    errorText: "#ff6b4a",
    ink: "#f7f7f7",
    body: "#d6d6d6",
    muted: "#a0a0a0",
    mutedSoft: "#7a7a7a",
    hairline: "#3a3a3a",
    hairlineSoft: "#2a2a2a",
    borderStrong: "#555555",
    canvas: "#121212",
    surfaceSoft: "#1c1c1c",
    surfaceCard: "#1e1e1e",
    surfaceStrong: "#262626",
    onPrimary: "#ffffff",
    legalLink: "#5c9dff",
    star: "#f7f7f7",
    statusOpen: "#34d399",
    statusClosed: "#ff6b4a",
    statusSoon: "#fbbf24",
    statusUnknown: "#a0a0a0",
    toneGood: "#34d399",
    toneBad: "#ff6b4a",
    toneNeutral: "#f7f7f7",
  },
};

// Per-category illustration tints (soft block + glyph behind list/detail cards).
// Light keeps the warm neutral pastels; dark uses deep tints with brighter
// glyphs so the blocks read as surfaces, not stickers.
export const categoryTint: Record<Scheme, Record<PlaceCategory, { bg: string; fg: string }>> = {
  light: {
    cafe: { bg: "#fdeee9", fg: "#b45309" },
    library: { bg: "#eef2f7", fg: "#3f5b86" },
    coworking: { bg: "#fdeaef", fg: "#ff385c" },
    university: { bg: "#eef4ee", fg: "#3f7a4f" },
    community: { bg: "#f3eefb", fg: "#6d4ba3" },
    other: { bg: "#f2f2f2", fg: "#6a6a6a" },
  },
  dark: {
    cafe: { bg: "#2a211b", fg: "#e8a35c" },
    library: { bg: "#1b2330", fg: "#8fb0de" },
    coworking: { bg: "#2e1a22", fg: "#ff6f8c" },
    university: { bg: "#1a261d", fg: "#79c98c" },
    community: { bg: "#241d33", fg: "#b495e6" },
    other: { bg: "#262626", fg: "#a0a0a0" },
  },
};

function hexToRgbTriplet(hex: string): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

// Maps the className color tokens to space-separated RGB triplets so Tailwind's
// `rgb(var(--token) / <alpha-value>)` keeps opacity utilities (bg-canvas/90) working.
function toVars(p: Palette): Record<string, string> {
  return {
    "--color-primary": hexToRgbTriplet(p.primary),
    "--color-primary-active": hexToRgbTriplet(p.primaryActive),
    "--color-primary-disabled": hexToRgbTriplet(p.primaryDisabled),
    "--color-error-text": hexToRgbTriplet(p.errorText),
    "--color-ink": hexToRgbTriplet(p.ink),
    "--color-body": hexToRgbTriplet(p.body),
    "--color-muted": hexToRgbTriplet(p.muted),
    "--color-muted-soft": hexToRgbTriplet(p.mutedSoft),
    "--color-hairline": hexToRgbTriplet(p.hairline),
    "--color-hairline-soft": hexToRgbTriplet(p.hairlineSoft),
    "--color-border-strong": hexToRgbTriplet(p.borderStrong),
    "--color-canvas": hexToRgbTriplet(p.canvas),
    "--color-surface-soft": hexToRgbTriplet(p.surfaceSoft),
    "--color-surface-card": hexToRgbTriplet(p.surfaceCard),
    "--color-surface-strong": hexToRgbTriplet(p.surfaceStrong),
    "--color-on-primary": hexToRgbTriplet(p.onPrimary),
    "--color-legal-link": hexToRgbTriplet(p.legalLink),
    "--color-star": hexToRgbTriplet(p.star),
  };
}

export const themeVars: Record<Scheme, Record<string, string>> = {
  light: toVars(palette.light),
  dark: toVars(palette.dark),
};
