/** @type {import('tailwindcss').Config} */
// Color tokens are CSS-variable-backed so light/dark themes resolve at runtime.
// The variables are injected by ThemeProvider via NativeWind `vars()` (see
// src/theme/colors.ts), with light-mode defaults declared in src/global.css.
// The space-separated `rgb(... / <alpha-value>)` form keeps opacity utilities
// (e.g. bg-canvas/90, bg-primary/10) working. Rausch is still the only brand
// voltage; radius/type tokens are static and ported from the web app's DESIGN.md.
const withVar = (name) => `rgb(var(${name}) / <alpha-value>)`;

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: withVar("--color-primary"),
          active: withVar("--color-primary-active"),
          disabled: withVar("--color-primary-disabled"),
        },
        "error-text": withVar("--color-error-text"),
        // Web-only accents, not themed (unused on the mobile surfaces).
        luxe: "#460479",
        plus: "#92174d",
        ink: withVar("--color-ink"),
        body: withVar("--color-body"),
        muted: {
          DEFAULT: withVar("--color-muted"),
          soft: withVar("--color-muted-soft"),
        },
        hairline: {
          DEFAULT: withVar("--color-hairline"),
          soft: withVar("--color-hairline-soft"),
        },
        "border-strong": withVar("--color-border-strong"),
        canvas: withVar("--color-canvas"),
        surface: {
          soft: withVar("--color-surface-soft"),
          card: withVar("--color-surface-card"),
          strong: withVar("--color-surface-strong"),
        },
        "on-primary": withVar("--color-on-primary"),
        "legal-link": withVar("--color-legal-link"),
        star: withVar("--color-star"),
      },
      borderRadius: {
        none: "0px",
        xs: "4px",
        sm: "8px",
        md: "14px",
        lg: "20px",
        xl: "32px",
        full: "9999px",
      },
      fontSize: {
        "display-xl": ["28px", { lineHeight: "40px", fontWeight: "700" }],
        "display-lg": ["22px", { lineHeight: "26px", fontWeight: "500" }],
        "display-md": ["21px", { lineHeight: "30px", fontWeight: "700" }],
        "display-sm": ["20px", { lineHeight: "24px", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "20px", fontWeight: "600" }],
        "title-sm": ["16px", { lineHeight: "20px", fontWeight: "500" }],
        rating: ["64px", { lineHeight: "70px", fontWeight: "700" }],
        "body-md": ["16px", { lineHeight: "24px", fontWeight: "400" }],
        "body-sm": ["14px", { lineHeight: "20px", fontWeight: "400" }],
        caption: ["14px", { lineHeight: "18px", fontWeight: "500" }],
        badge: ["12px", { lineHeight: "15px", fontWeight: "600" }],
        "uppercase-tag": ["11px", { lineHeight: "14px", fontWeight: "700", letterSpacing: "0.5px" }],
      },
    },
  },
  plugins: [],
};
