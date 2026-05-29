import type { ReviewAggregate, ReviewAxis } from "@/types/review";

// Same weights as the objective score (src/lib/place-scores.ts). Sharing the
// shape keeps the two pills comparable — when both are present, "laptop is
// 35% of either score" reads consistently across the UI.
const COMMUNITY_WEIGHTS: Record<ReviewAxis, number> = {
  laptop: 0.35,
  wifi: 0.25,
  outlets: 0.2,
  quiet: 0.2,
} as const;

if (__DEV__) {
  const sum = Object.values(COMMUNITY_WEIGHTS).reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 1) > 1e-9) {
    throw new Error(`COMMUNITY_WEIGHTS must sum to 1.0 (got ${sum})`);
  }
}

const AXES: ReadonlyArray<ReviewAxis> = ["laptop", "wifi", "outlets", "quiet"];

export interface CommunityScoreBreakdown {
  /** 0–10 composite computed from per-axis averages. */
  value10: number;
  parts: ReviewAggregate["averages"];
  weights: Record<ReviewAxis, number>;
  count: number;
  counts_per_axis: ReviewAggregate["counts_per_axis"];
}

// Returns null when no axis has any rating — the UI should show a "no
// community score yet" state in that case. Weights are renormalized over
// axes that have data, so a place with only wifi ratings reports a true
// 0–10 wifi score rather than a deflated composite.
export function communityScoreBreakdown(
  aggregate: ReviewAggregate,
): CommunityScoreBreakdown | null {
  if (aggregate.count === 0) return null;

  let totalWeight = 0;
  let weightedSum = 0;
  for (const axis of AXES) {
    const avg = aggregate.averages[axis];
    if (avg === null) continue;
    totalWeight += COMMUNITY_WEIGHTS[axis];
    weightedSum += avg * COMMUNITY_WEIGHTS[axis];
  }
  if (totalWeight === 0) return null;

  return {
    value10: weightedSum / totalWeight,
    parts: aggregate.averages,
    weights: COMMUNITY_WEIGHTS,
    count: aggregate.count,
    counts_per_axis: aggregate.counts_per_axis,
  };
}
