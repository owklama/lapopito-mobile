import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAuthSafe } from "@/hooks/use-auth-safe";
import { reviewsService } from "@/services";
import { computeMarketStats, EMPTY_MARKET_STATS, type MarketStats } from "@/lib/place-scores";
import type { ClosureReportInput, ReviewAggregate, ReviewInput } from "@/types/review";

const reviewsKey = (slug: string) => ["reviews", slug] as const;
const myReviewKey = (slug: string) => ["my-review", slug] as const;
const myReviewStatsKey = ["my-review-stats"] as const;
const allAggregatesKey = ["reviews", "aggregates", "all"] as const;

export function usePlaceReviews(slug: string | undefined) {
  return useQuery({
    queryKey: reviewsKey(slug ?? ""),
    queryFn: () => reviewsService.list(slug!),
    enabled: Boolean(slug),
    staleTime: 60 * 1000,
  });
}

// Batch read of every place's aggregate. Used by cards + detail panel to
// compute platform-wide stats for the market-relative Laptopito score. Live
// recompute: invalidated by useUpsertReview / useDeleteReview below so the
// distribution refreshes the moment a review lands.
export function useAllAggregates() {
  return useQuery({
    queryKey: allAggregatesKey,
    queryFn: () => reviewsService.listAll(),
    enabled: reviewsService.enabled,
    staleTime: 60 * 1000,
  });
}

export interface ReviewsBundle {
  aggregates: Record<string, ReviewAggregate>;
  stats: MarketStats;
  /** True while the initial fetch is in flight. Cards use this to decide
   *  whether to show a value-only skeleton on the score numbers. False when
   *  the API is unconfigured (NullReviewsSource) — the bundle is just empty. */
  isLoading: boolean;
}

// Bundle that gives every consumer the same memoized stats object — avoids
// 87 cards each calling `computeMarketStats` on the same data. When the
// reviews API isn't configured, returns empty data with `isLoading: false`
// so the UI degrades to the curated baseline without flashing skeletons.
//
// Only `data` is in the memo deps — recomputing `computeMarketStats` when
// `isLoading` flips alone would cost a double pass per fetch cycle on the
// same identical aggregates.
export function useReviewsBundle(): ReviewsBundle {
  const query = useAllAggregates();
  const data = query.data;
  const computed = useMemo(() => {
    if (!reviewsService.enabled) {
      return { aggregates: {}, stats: EMPTY_MARKET_STATS };
    }
    const aggregates = data ?? {};
    return {
      aggregates,
      stats: data ? computeMarketStats(aggregates) : EMPTY_MARKET_STATS,
    };
  }, [data]);
  return { ...computed, isLoading: reviewsService.enabled ? query.isLoading : false };
}

// Per-user roll-up: how many reviews the signed-in user has written, their
// mean score across axes, and the freshness of the last one. Backs the
// account stats row in the mobile menu.
export function useMyReviewStats() {
  const { isSignedIn, getToken } = useAuthSafe();
  return useQuery({
    queryKey: myReviewStatsKey,
    queryFn: async () => {
      const token = await getToken();
      if (!token) return null;
      return reviewsService.getMyStats(token);
    },
    enabled: Boolean(isSignedIn) && reviewsService.enabled,
    staleTime: 60 * 1000,
  });
}

// Returns the signed-in user's own review for this place, or null. Disabled
// when the user is signed out or the reviews API isn't configured.
export function useMyReview(slug: string | undefined) {
  const { isSignedIn, getToken } = useAuthSafe();
  return useQuery({
    queryKey: myReviewKey(slug ?? ""),
    queryFn: async () => {
      if (!slug) return null;
      const token = await getToken();
      if (!token) return null;
      return reviewsService.getMine(slug, token);
    },
    enabled: Boolean(slug) && Boolean(isSignedIn) && reviewsService.enabled,
    staleTime: 60 * 1000,
  });
}

export function useUpsertReview(slug: string) {
  const { getToken } = useAuthSafe();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ReviewInput) => {
      const token = await getToken();
      if (!token) throw new Error("not_signed_in");
      return reviewsService.upsert(slug, input, token);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: reviewsKey(slug) });
      qc.invalidateQueries({ queryKey: myReviewKey(slug) });
      qc.invalidateQueries({ queryKey: myReviewStatsKey });
      qc.invalidateQueries({ queryKey: allAggregatesKey });
    },
  });
}

export function useDeleteReview(slug: string) {
  const { getToken } = useAuthSafe();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const token = await getToken();
      if (!token) throw new Error("not_signed_in");
      return reviewsService.remove(slug, token);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: reviewsKey(slug) });
      qc.invalidateQueries({ queryKey: myReviewKey(slug) });
      qc.invalidateQueries({ queryKey: myReviewStatsKey });
      qc.invalidateQueries({ queryKey: allAggregatesKey });
    },
  });
}

export function useReportClosure(slug: string) {
  const { getToken } = useAuthSafe();
  return useMutation({
    mutationFn: async (input: ClosureReportInput) => {
      const token = await getToken();
      if (!token) throw new Error("not_signed_in");
      return reviewsService.reportClosure(slug, input, token);
    },
  });
}
