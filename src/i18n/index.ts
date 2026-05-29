import { reloadAppAsync } from "expo";
import * as SecureStore from "expo-secure-store";
import { I18nManager } from "react-native";

import { en } from "@/i18n/en";
import { he } from "@/i18n/he";

// The app ships two locales. Hebrew is the canonical key set (he.ts, `as const`)
// and `Translations` is derived from it so en.ts is forced to stay in parity.
// Hebrew renders RTL, English renders LTR — flipping the layout direction needs
// a native reload, which changeLanguage()/ensureRtlApplied() orchestrate.
export type Lang = "he" | "en";

/** he.ts's shape with every string-literal leaf widened to `string`. en.ts is
 *  typed as this, so a missing or extra key is a compile error. */
export type Translations = {
  [K in keyof typeof he]: Localized<(typeof he)[K]>;
};
type Localized<T> = T extends string ? string : { [K in keyof T]: Localized<T[K]> };

type Vars = Record<string, string | number>;

const LANG_KEY = "laptopito.lang";
const RELOAD_GUARD_KEY = "laptopito.rtl-reload-for";

function safeGetItem(key: string): string | null {
  try {
    return SecureStore.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    SecureStore.setItem(key, value);
  } catch {
    // Persistence is best-effort; an unavailable keychain shouldn't crash boot.
  }
}

/** Read the persisted language synchronously (so direction can be set before
 *  the first render). Defaults to Hebrew. */
export function getStoredLang(): Lang {
  return safeGetItem(LANG_KEY) === "en" ? "en" : "he";
}

let activeLang: Lang = getStoredLang();

function dict(lang: Lang): Translations | typeof he {
  return lang === "en" ? en : he;
}

export function getActiveLang(): Lang {
  return activeLang;
}

export function setActiveLang(lang: Lang): void {
  activeLang = lang;
}

export function isRtlLang(lang: Lang): boolean {
  return lang === "he";
}

function lookup(path: string, source: object): unknown {
  return path.split(".").reduce<unknown>((acc, key) => {
    if (acc && typeof acc === "object" && key in acc) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, source);
}

function interpolate(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_, k: string) =>
    k in vars ? String(vars[k]) : `{{${k}}}`,
  );
}

/**
 * Translate a dot-path key in the active language with optional `{{var}}`
 * interpolation. Supports the `_one` suffix for singular forms: pass `{ count }`
 * and `t()` picks `key_one` when count === 1 and that variant exists. Falls back
 * to the Hebrew string, then the raw key, if a translation is missing.
 */
export function t(key: string, vars?: Vars): string {
  const source = dict(activeLang);
  const resolve = (k: string): string | undefined => {
    const v = lookup(k, source);
    if (typeof v === "string") return v;
    const fallback = lookup(k, he);
    return typeof fallback === "string" ? fallback : undefined;
  };

  if (vars && typeof vars.count === "number" && vars.count === 1) {
    const oneVal = resolve(`${key}_one`);
    if (oneVal !== undefined) return interpolate(oneVal, vars);
  }
  const val = resolve(key);
  return val !== undefined ? interpolate(val, vars) : key;
}

// ── Layout direction ──────────────────────────────────────────────────────
// `I18nManager.forceRTL` writes a native flag, but `isRTL` (and therefore the
// rendered layout) only picks it up after a full reload. We set the flag eagerly
// at module load, then reload once if the live value still disagrees.

/** Set the native RTL flag to match the persisted language. Call at module load
 *  of the root layout, before the first render. */
export function applyInitialDirection(): void {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(isRtlLang(activeLang));
}

/** If the live RTL value doesn't match the active language, reload once to apply
 *  it. Guarded so a platform that refuses to persist the flag can't loop. */
export async function ensureRtlApplied(): Promise<void> {
  const desired = isRtlLang(activeLang);
  if (I18nManager.isRTL === desired) {
    SecureStore.deleteItemAsync(RELOAD_GUARD_KEY).catch(() => {});
    return;
  }
  if (safeGetItem(RELOAD_GUARD_KEY) === activeLang) return; // already tried; don't loop
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(desired);
  safeSetItem(RELOAD_GUARD_KEY, activeLang);
  await reloadAppAsync();
}

/** Persist + activate a new language and reload (Hebrew⇄English always flips
 *  direction, so a reload is required for the layout to mirror). */
export async function changeLanguage(next: Lang): Promise<void> {
  if (next === activeLang) return;
  safeSetItem(LANG_KEY, next);
  setActiveLang(next);
  safeSetItem(RELOAD_GUARD_KEY, ""); // let the post-reload check run fresh
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(isRtlLang(next));
  await reloadAppAsync();
}
