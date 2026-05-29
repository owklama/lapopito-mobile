import axios from "axios";
import {
  closureReportResponseSchema,
  emptyMyReviewStats,
  emptyReviewAggregate,
  myReviewResponseSchema,
  myReviewStatsResponseSchema,
  reviewAggregatesResponseSchema,
  reviewsListResponseSchema,
  upsertReviewResponseSchema,
  type ClosureReportInput,
  type MyReviewStats,
  type Review,
  type ReviewAggregate,
  type ReviewInput,
  type ReviewsListResponse,
} from "@/types/review";

export interface ReviewsSource {
  /** True when a reviews API URL is configured; false means writes are disabled. */
  readonly enabled: boolean;
  list: (placeSlug: string) => Promise<ReviewsListResponse>;
  /** Batch read of every place's aggregate — feeds the market-relative
   *  Laptopito distribution. Places with zero reviews are absent from the map. */
  listAll: () => Promise<Record<string, ReviewAggregate>>;
  getMine: (placeSlug: string, token: string) => Promise<Review | null>;
  /** Aggregate stats across every review the signed-in user has written. */
  getMyStats: (token: string) => Promise<MyReviewStats>;
  upsert: (placeSlug: string, input: ReviewInput, token: string) => Promise<Review>;
  remove: (placeSlug: string, token: string) => Promise<void>;
  /** Flag a place as permanently closed. Moderation lives server-side; this
   *  just records the signal. */
  reportClosure: (placeSlug: string, input: ClosureReportInput, token: string) => Promise<void>;
}

// Returned when VITE_REVIEWS_API_URL is unset. Reads return an empty aggregate
// so the UI can render a "no community score yet" state without branching;
// writes throw — callers should gate write affordances behind `enabled`.
class NullReviewsSource implements ReviewsSource {
  readonly enabled = false;

  async list(): Promise<ReviewsListResponse> {
    return { reviews: [], aggregate: emptyReviewAggregate };
  }

  async listAll(): Promise<Record<string, ReviewAggregate>> {
    return {};
  }

  async getMine(): Promise<Review | null> {
    return null;
  }

  async getMyStats(): Promise<MyReviewStats> {
    return emptyMyReviewStats;
  }

  async upsert(): Promise<Review> {
    throw new Error("Reviews API is not configured (VITE_REVIEWS_API_URL is unset).");
  }

  async remove(): Promise<void> {
    throw new Error("Reviews API is not configured (VITE_REVIEWS_API_URL is unset).");
  }

  async reportClosure(): Promise<void> {
    throw new Error("Reviews API is not configured (VITE_REVIEWS_API_URL is unset).");
  }
}

class RemoteReviewsSource implements ReviewsSource {
  readonly enabled = true;
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  async list(placeSlug: string): Promise<ReviewsListResponse> {
    const { data } = await axios.get(`${this.baseUrl}/places/${placeSlug}/reviews`);
    return reviewsListResponseSchema.parse(data);
  }

  async listAll(): Promise<Record<string, ReviewAggregate>> {
    const { data } = await axios.get(`${this.baseUrl}/reviews/aggregates`);
    return reviewAggregatesResponseSchema.parse(data).aggregates;
  }

  async getMine(placeSlug: string, token: string): Promise<Review | null> {
    const { data } = await axios.get(`${this.baseUrl}/places/${placeSlug}/reviews/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return myReviewResponseSchema.parse(data).review;
  }

  async getMyStats(token: string): Promise<MyReviewStats> {
    const { data } = await axios.get(`${this.baseUrl}/reviews/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return myReviewStatsResponseSchema.parse(data).stats;
  }

  async upsert(placeSlug: string, input: ReviewInput, token: string): Promise<Review> {
    const { data } = await axios.put(`${this.baseUrl}/places/${placeSlug}/reviews`, input, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return upsertReviewResponseSchema.parse(data).review;
  }

  async remove(placeSlug: string, token: string): Promise<void> {
    await axios.delete(`${this.baseUrl}/places/${placeSlug}/reviews`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async reportClosure(placeSlug: string, input: ClosureReportInput, token: string): Promise<void> {
    const { data } = await axios.post(
      `${this.baseUrl}/places/${placeSlug}/closure-reports`,
      input,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    closureReportResponseSchema.parse(data);
  }
}

export function createReviewsService(apiUrl?: string): ReviewsSource {
  if (apiUrl) return new RemoteReviewsSource(apiUrl);
  return new NullReviewsSource();
}
