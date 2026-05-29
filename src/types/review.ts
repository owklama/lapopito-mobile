import { z } from "zod";

export const reviewAxisSchema = z.enum(["laptop", "wifi", "outlets", "quiet"]);
export type ReviewAxis = z.infer<typeof reviewAxisSchema>;

// Per-axis score is 0–10 integer, nullable so a reviewer can skip axes they
// don't have an opinion on. Mirrors how `laptopitoScoreBreakdown` treats unknown
// signals as non-contributing.
const axisScoreSchema = z.number().int().min(0).max(10).nullable();

export const reviewScoresSchema = z.object({
  laptop: axisScoreSchema,
  wifi: axisScoreSchema,
  outlets: axisScoreSchema,
  quiet: axisScoreSchema,
});
export type ReviewScores = z.infer<typeof reviewScoresSchema>;

// Payload the frontend submits when creating or updating a review.
export const reviewInputSchema = z.object({
  scores: reviewScoresSchema.refine(
    (s) => s.laptop !== null || s.wifi !== null || s.outlets !== null || s.quiet !== null,
    { message: "at least one axis must be rated" },
  ),
  comment_he: z.string().trim().max(400).nullable().optional(),
});
export type ReviewInput = z.infer<typeof reviewInputSchema>;

// Public review row. Anonymized — no user_id leaves the server. The "is mine"
// state is tracked separately via the /reviews/me endpoint.
export const reviewSchema = z.object({
  id: z.string().uuid(),
  place_slug: z.string(),
  scores: reviewScoresSchema,
  comment_he: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type Review = z.infer<typeof reviewSchema>;

// Aggregate stats over all reviews for one place. The client computes the
// composite Community Score from these averages using the same weights as
// the objective Laptopito score (src/lib/place-scores.ts) — keeping the
// weighting logic in one place avoids drift between client and server.
export const reviewAggregateSchema = z.object({
  count: z.number().int().nonnegative(),
  averages: z.object({
    laptop: z.number().nullable(),
    wifi: z.number().nullable(),
    outlets: z.number().nullable(),
    quiet: z.number().nullable(),
  }),
  counts_per_axis: z.object({
    laptop: z.number().int().nonnegative(),
    wifi: z.number().int().nonnegative(),
    outlets: z.number().int().nonnegative(),
    quiet: z.number().int().nonnegative(),
  }),
});
export type ReviewAggregate = z.infer<typeof reviewAggregateSchema>;

export const reviewsListResponseSchema = z.object({
  reviews: z.array(reviewSchema),
  aggregate: reviewAggregateSchema,
});
export type ReviewsListResponse = z.infer<typeof reviewsListResponseSchema>;

// Slug-keyed map of aggregates returned by GET /reviews/aggregates. Used to
// seed the platform-wide distribution that drives market-relative Laptopito
// scores (see src/lib/place-scores.ts). Returned as a map (not an array) so
// lookups in the render path are O(1) and the wire format is self-describing.
export const reviewAggregatesResponseSchema = z.object({
  aggregates: z.record(z.string(), reviewAggregateSchema),
});
export type ReviewAggregatesResponse = z.infer<typeof reviewAggregatesResponseSchema>;

export const myReviewResponseSchema = z.object({
  review: reviewSchema.nullable(),
});
export type MyReviewResponse = z.infer<typeof myReviewResponseSchema>;

// Aggregated stats over every review the signed-in user has written. Powers
// the account section in the mobile menu (review count, mean score across
// axes, freshness of last activity).
export const myReviewStatsSchema = z.object({
  count: z.number().int().nonnegative(),
  avg_score: z.number().nullable(),
  last_reviewed_at: z.string().nullable(),
});
export type MyReviewStats = z.infer<typeof myReviewStatsSchema>;

export const myReviewStatsResponseSchema = z.object({
  stats: myReviewStatsSchema,
});
export type MyReviewStatsResponse = z.infer<typeof myReviewStatsResponseSchema>;

export const emptyMyReviewStats: MyReviewStats = {
  count: 0,
  avg_score: null,
  last_reviewed_at: null,
};

export const upsertReviewResponseSchema = z.object({
  review: reviewSchema,
});
export type UpsertReviewResponse = z.infer<typeof upsertReviewResponseSchema>;

// Closure report — submitted from the review modal when a user wants to flag
// a place as permanently closed instead of rating it. Server-side moderation
// decides whether/when to delist; the client just records the signal.
export const closureReportInputSchema = z.object({
  note_he: z.string().trim().max(400).nullable().optional(),
});
export type ClosureReportInput = z.infer<typeof closureReportInputSchema>;

export const closureReportResponseSchema = z.object({
  ok: z.literal(true),
});
export type ClosureReportResponse = z.infer<typeof closureReportResponseSchema>;

export const emptyReviewAggregate: ReviewAggregate = {
  count: 0,
  averages: { laptop: null, wifi: null, outlets: null, quiet: null },
  counts_per_axis: { laptop: 0, wifi: 0, outlets: 0, quiet: 0 },
};
