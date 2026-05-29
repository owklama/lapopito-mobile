import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAuthSafe } from "@/hooks/use-auth-safe";
import { favoritesService } from "@/services";
import type { FavoritesListResponse } from "@/types/favorite";

const favoritesKey = ["favorites"] as const;

// Returns the signed-in user's favorite slugs as a Set for O(1) `has` checks
// in cards/markers. Disabled when signed out or the favorites API isn't
// configured — `data` is null so callers can distinguish "not loaded" from
// "loaded, empty".
export function useFavorites() {
  const { isSignedIn, getToken } = useAuthSafe();
  const query = useQuery({
    queryKey: favoritesKey,
    queryFn: async (): Promise<FavoritesListResponse> => {
      const token = await getToken();
      if (!token) return { favorites: [] };
      return favoritesService.list(token);
    },
    enabled: Boolean(isSignedIn) && favoritesService.enabled,
    staleTime: 60 * 1000,
  });

  const slugSet = useMemo(
    () => new Set((query.data?.favorites ?? []).map((f) => f.place_slug)),
    [query.data],
  );

  return {
    ...query,
    slugSet,
    isFavorite: (slug: string) => slugSet.has(slug),
    /** True when the toggle UI should be interactive (signed in + service enabled). */
    canFavorite: Boolean(isSignedIn) && favoritesService.enabled,
  };
}

// Optimistic toggle. Cancels in-flight reads, snapshots the cache, applies
// the flip locally, then reconciles on settle.
export function useToggleFavorite() {
  const { getToken } = useAuthSafe();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ slug, next }: { slug: string; next: boolean }) => {
      const token = await getToken();
      if (!token) throw new Error("not_signed_in");
      if (next) {
        await favoritesService.add(slug, token);
      } else {
        await favoritesService.remove(slug, token);
      }
      return { slug, next };
    },
    onMutate: async ({ slug, next }) => {
      await qc.cancelQueries({ queryKey: favoritesKey });
      const previous = qc.getQueryData<FavoritesListResponse>(favoritesKey);
      qc.setQueryData<FavoritesListResponse>(favoritesKey, (old) => {
        const list = old?.favorites ?? [];
        if (next) {
          if (list.some((f) => f.place_slug === slug)) return old ?? { favorites: list };
          return {
            favorites: [{ place_slug: slug, created_at: new Date().toISOString() }, ...list],
          };
        }
        return { favorites: list.filter((f) => f.place_slug !== slug) };
      });
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(favoritesKey, ctx.previous);
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: favoritesKey });
    },
  });
}
