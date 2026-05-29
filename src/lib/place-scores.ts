import type { NoiseLevel, Place, TriState } from "@/types/place";
import type { ReviewAggregate, ReviewAxis } from "@/types/review";

// The four axes Laptopito and Community both score on. Single source of truth
// for iteration order in panels, blending math, and weight lookup.
export const LAPTOPITO_AXES = ["laptop", "wifi", "outlets", "quiet"] as const;
export type LaptopitoAxis = (typeof LAPTOPITO_AXES)[number];

// Same weights used by communityScoreBreakdown in src/lib/community-score.ts —
// keep the two in sync so "laptop is 35% of either score" reads consistently.
export const LAPTOPITO_WEIGHTS: Record<LaptopitoAxis, number> = {
  laptop: 0.35,
  wifi: 0.25,
  outlets: 0.2,
  quiet: 0.2,
} as const;

// Catch silent drift the moment a contributor edits the table to an
// unbalanced set. Runs only in dev so prod bundles stay clean.
if (__DEV__) {
  const sum = Object.values(LAPTOPITO_WEIGHTS).reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 1) > 1e-9) {
    throw new Error(`LAPTOPITO_WEIGHTS must sum to 1.0 (got ${sum})`);
  }
}

// Minimum review count on a given axis before that axis gets a Laptopito
// number at all. Below this we render "—" — Laptopito reflects community
// ranking, and we'd rather show nothing than pretend a 10/10 curated default
// is a real signal.
export const MARKET_MIN_REVIEWS = 3;

// Minimum number of *places* (with ≥MARKET_MIN_REVIEWS reviews on the axis)
// required before we trust the sample mean/stdev for that axis. Below this the
// distribution is too noisy to anchor against, so we use a fixed σ instead.
const MARKET_MIN_SAMPLE = 10;

// Default σ used when the live sample isn't large enough yet. Tuned so a
// "good" place lands around 8–9 and a "weak" one around 5–6 when the catalog
// is still small — i.e., the scale feels alive from day one.
const MARKET_DEFAULT_SIGMA = 1.0;

// Hard floor/ceiling for sample σ. A degenerate distribution (all values
// identical, σ→0) would otherwise blow z-scores up to ±∞; an extreme spread
// (single outlier inflating σ→3+) would flatten everyone toward 7.
const MARKET_SIGMA_MIN = 0.5;
const MARKET_SIGMA_MAX = 2.0;

// Where the platform mean lands on the 0–10 Laptopito scale. 7 matches the
// Airbnb/booking convention ("decent = 7, great = 9") and the existing visual
// language of the app — sub-5 reads as "avoid", 9+ reads as "exceptional".
const MARKET_ANCHOR = 7;

// Per-axis platform statistics derived from every place's review aggregate.
// `sampleCount` is the number of places that contributed to mean/std — when
// it's below MARKET_MIN_SAMPLE we use a default σ instead of the live one.
export interface AxisStat {
  mean: number;
  std: number;
  sampleCount: number;
}
export type MarketStats = Record<LaptopitoAxis, AxisStat>;

const EMPTY_AXIS_STAT: AxisStat = {
  mean: MARKET_ANCHOR,
  std: MARKET_DEFAULT_SIGMA,
  sampleCount: 0,
};

export const EMPTY_MARKET_STATS: MarketStats = {
  laptop: EMPTY_AXIS_STAT,
  wifi: EMPTY_AXIS_STAT,
  outlets: EMPTY_AXIS_STAT,
  quiet: EMPTY_AXIS_STAT,
};

// Compute mean/std for each axis across all places that have ≥MARKET_MIN_REVIEWS
// reviews on that axis. Places below the threshold are excluded from the
// distribution (their numbers aren't trusted yet) and render as "—" until
// they cross the threshold.
export function computeMarketStats(aggregates: Record<string, ReviewAggregate>): MarketStats {
  const stats = {} as MarketStats;
  for (const axis of LAPTOPITO_AXES) {
    const values: number[] = [];
    for (const slug in aggregates) {
      const agg = aggregates[slug];
      const avg = agg.averages[axis as ReviewAxis];
      const count = agg.counts_per_axis[axis as ReviewAxis];
      if (avg !== null && count >= MARKET_MIN_REVIEWS) values.push(avg);
    }
    if (values.length === 0) {
      stats[axis] = { mean: MARKET_ANCHOR, std: MARKET_DEFAULT_SIGMA, sampleCount: 0 };
      continue;
    }
    const mean = values.reduce((s, v) => s + v, 0) / values.length;
    const variance =
      values.length > 1 ? values.reduce((s, v) => s + (v - mean) ** 2, 0) / (values.length - 1) : 0;
    const rawStd = Math.sqrt(variance);
    const std =
      values.length < MARKET_MIN_SAMPLE
        ? MARKET_DEFAULT_SIGMA
        : Math.min(MARKET_SIGMA_MAX, Math.max(MARKET_SIGMA_MIN, rawStd));
    stats[axis] = { mean, std, sampleCount: values.length };
  }
  return stats;
}

// z-score around the platform anchor (7), clamped to 0–10. 1σ above the mean
// → 8.0, 2σ → 9.0; 1σ below → 6.0, 2σ → 5.0. Linear (not sigmoid) so the
// FormulaPanel arithmetic stays explainable: "your wifi avg is 1.2σ above
// platform → Laptopito 8.2".
function marketLaptopitoAxis(placeAvg: number, stat: AxisStat): number {
  const z = (placeAvg - stat.mean) / stat.std;
  return Math.max(0, Math.min(10, MARKET_ANCHOR + z));
}

// Busy-vs-quiet inversion is for the busyness meter only; not part of the
// Laptopito composite. Keep the unknown-as-5 fallback here — busyness is a
// midpoint-default question ("how noisy is it right now"), not a composite
// where unknowns should drop out.
const NOISE_TO_BUSY_10: Record<NoiseLevel, number> = {
  quiet: 2,
  medium: 5,
  noisy: 9,
  unknown: 5,
};
const CALLS_TO_BUSY_10: Record<TriState, number> = {
  yes: 2,
  maybe: 5,
  no: 8,
  unknown: 5,
};

export function busynessScore(place: Place): number {
  return (
    (NOISE_TO_BUSY_10[place.workspace.noise] + CALLS_TO_BUSY_10[place.workspace.good_for_calls]) / 2
  );
}

export interface LaptopitoScoreBreakdown {
  /** Headline 0–5 value rendered in the rating tile. `null` when no axis has
   *  enough reviews to score — the UI renders "—". */
  value: number | null;
  /** 0–10 per-axis values that feed the composite. `null` means the axis is
   *  below MARKET_MIN_REVIEWS and was excluded from the composite. Renders
   *  as "—" in the formula panel. */
  parts: Record<LaptopitoAxis, number | null>;
  /** Per-axis review counts — used by the formula panel tooltip
   *  ("calibrated by N reviews"). */
  counts: Record<LaptopitoAxis, number>;
  /** Total number of *distinct reviewers* for the place. A reviewer who only
   *  rated 2 of 4 axes counts once here — not the sum of `counts`. */
  totalReviews: number;
  /** True for axes whose value reflects community input (i.e., crossed the
   *  per-axis review threshold and was market-normalized). All `false` for an
   *  unrated place. */
  blended: Record<LaptopitoAxis, boolean>;
  weights: typeof LAPTOPITO_WEIGHTS;
}

export function laptopitoScoreBreakdown(
  place: Place,
  aggregate?: ReviewAggregate,
  stats?: MarketStats,
): LaptopitoScoreBreakdown {
  void place; // workspace fields no longer influence Laptopito — kept for API stability
  const community = aggregate?.averages ?? null;
  const counts_per_axis = aggregate?.counts_per_axis ?? null;

  const parts = {} as Record<LaptopitoAxis, number | null>;
  const counts = {} as Record<LaptopitoAxis, number>;
  const blended = {} as Record<LaptopitoAxis, boolean>;

  for (const axis of LAPTOPITO_AXES) {
    const u = community ? community[axis as ReviewAxis] : null;
    const ct = counts_per_axis ? counts_per_axis[axis as ReviewAxis] : 0;
    const useMarket = stats !== undefined && u !== null && ct >= MARKET_MIN_REVIEWS;
    parts[axis] = useMarket ? marketLaptopitoAxis(u, stats[axis]) : null;
    counts[axis] = ct;
    blended[axis] = useMarket;
  }

  // Composite renormalizes weights over axes that have a value. When every
  // axis is below the review threshold there's nothing to average — return
  // null and let the UI render "—".
  let totalWeight = 0;
  let weightedSum = 0;
  for (const axis of LAPTOPITO_AXES) {
    const v = parts[axis];
    if (v === null) continue;
    totalWeight += LAPTOPITO_WEIGHTS[axis];
    weightedSum += v * LAPTOPITO_WEIGHTS[axis];
  }
  const composite10 = totalWeight > 0 ? weightedSum / totalWeight : null;

  return {
    value: composite10 === null ? null : composite10 / 2,
    parts,
    counts,
    totalReviews: aggregate?.count ?? 0,
    blended,
    weights: LAPTOPITO_WEIGHTS,
  };
}

export function laptopitoFriendlyScore10(
  place: Place,
  aggregate?: ReviewAggregate,
  stats?: MarketStats,
): number | null {
  const v = laptopitoScoreBreakdown(place, aggregate, stats).value;
  return v === null ? null : v * 2;
}

// Wifi cell in the score board — market-relative when the wifi axis has
// enough reviews, "—" otherwise.
export function wifiSignalScore10(
  place: Place,
  aggregate?: ReviewAggregate,
  stats?: MarketStats,
): number | null {
  return laptopitoScoreBreakdown(place, aggregate, stats).parts.wifi;
}
