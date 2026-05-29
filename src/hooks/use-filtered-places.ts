import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";
import { useFiltersStore } from "@/stores/filters-store";
import { usePlaces } from "@/hooks/use-places";
import { useFavorites } from "@/hooks/use-favorites";
import { isOpenNow } from "@/lib/opening-hours";
import type { Place } from "@/types/place";

interface FilterValues {
  categories: Place["category"][];
  openNow: boolean;
  hasOutlets: boolean;
  quiet: boolean;
  goodForCalls: boolean;
  openOnShabbat: boolean;
  freeOnly: boolean;
  savedOnly: boolean;
  search: string;
}

function matchesSearch(p: Place, q: string) {
  if (!q.trim()) return true;
  const needle = q.trim().toLowerCase();
  return [p.name_he, p.name_en, p.neighborhood_he, p.neighborhood_en, p.address_he, p.address_en]
    .filter(Boolean)
    .some((s) => s!.toLowerCase().includes(needle));
}

function passesFilters(p: Place, f: FilterValues, savedSlugs: Set<string>) {
  if (f.categories.length > 0 && !f.categories.includes(p.category)) return false;
  // `new Date()` inside the predicate so the memo doesn't capture a stale
  // instant — a tab left open across an hour boundary would otherwise filter
  // against the time the memo last ran, not the actual current time.
  if (f.openNow && !isOpenNow(p.opening_hours_he, new Date())) return false;
  if (f.hasOutlets && p.workspace.outlets !== "good") return false;
  if (f.quiet && p.workspace.noise !== "quiet") return false;
  if (f.goodForCalls && p.workspace.good_for_calls !== "yes") return false;
  if (f.openOnShabbat && !p.open_on_shabbat) return false;
  if (f.freeOnly && p.requires_payment) return false;
  if (f.savedOnly && !savedSlugs.has(p.slug)) return false;
  if (!matchesSearch(p, f.search)) return false;
  return true;
}

export function useFilteredPlaces() {
  const { data: places, isLoading, error } = usePlaces();
  const { slugSet: savedSlugs } = useFavorites();
  const filters = useFiltersStore(
    useShallow((s) => ({
      categories: s.categories,
      openNow: s.openNow,
      hasOutlets: s.hasOutlets,
      quiet: s.quiet,
      goodForCalls: s.goodForCalls,
      openOnShabbat: s.openOnShabbat,
      freeOnly: s.freeOnly,
      savedOnly: s.savedOnly,
      search: s.search,
    })),
  );

  const filtered = useMemo(() => {
    if (!places) return [];
    return places.filter((p) => passesFilters(p, filters, savedSlugs));
  }, [places, filters, savedSlugs]);

  return { places: filtered, allPlaces: places ?? [], isLoading, error };
}
