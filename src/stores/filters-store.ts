import { create } from "zustand";
import type { PlaceCategory } from "@/types/place";

// UI filter state (ephemeral, client-only). Server state — the place list —
// lives in React Query; the two combine only in use-filtered-places. Ported
// from the web app's filters-store, minus the web-specific useShallow helpers.
export interface FilterState {
  categories: PlaceCategory[];
  openNow: boolean;
  hasOutlets: boolean;
  quiet: boolean;
  goodForCalls: boolean;
  openOnShabbat: boolean;
  freeOnly: boolean;
  savedOnly: boolean;
  search: string;

  toggleCategory: (c: PlaceCategory) => void;
  setOpenNow: (v: boolean) => void;
  setHasOutlets: (v: boolean) => void;
  setQuiet: (v: boolean) => void;
  setGoodForCalls: (v: boolean) => void;
  setOpenOnShabbat: (v: boolean) => void;
  setFreeOnly: (v: boolean) => void;
  setSavedOnly: (v: boolean) => void;
  setSearch: (q: string) => void;
  reset: () => void;
}

const initial = {
  categories: [] as PlaceCategory[],
  openNow: false,
  hasOutlets: false,
  quiet: false,
  goodForCalls: false,
  openOnShabbat: false,
  freeOnly: false,
  savedOnly: false,
  search: "",
};

export const useFiltersStore = create<FilterState>((set) => ({
  ...initial,
  toggleCategory: (c) =>
    set((s) => ({
      categories: s.categories.includes(c)
        ? s.categories.filter((x) => x !== c)
        : [...s.categories, c],
    })),
  setOpenNow: (v) => set({ openNow: v }),
  setHasOutlets: (v) => set({ hasOutlets: v }),
  setQuiet: (v) => set({ quiet: v }),
  setGoodForCalls: (v) => set({ goodForCalls: v }),
  setOpenOnShabbat: (v) => set({ openOnShabbat: v }),
  setFreeOnly: (v) => set({ freeOnly: v }),
  setSavedOnly: (v) => set({ savedOnly: v }),
  setSearch: (q) => set({ search: q }),
  reset: () => set(initial),
}));

export const selectActiveFilterCount = (s: FilterState) =>
  s.categories.length +
  Number(s.openNow) +
  Number(s.hasOutlets) +
  Number(s.quiet) +
  Number(s.goodForCalls) +
  Number(s.openOnShabbat) +
  Number(s.freeOnly) +
  Number(s.savedOnly);
