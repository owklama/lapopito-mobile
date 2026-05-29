import axios from "axios";
import { favoritesListResponseSchema, type FavoritesListResponse } from "@/types/favorite";

export interface FavoritesSource {
  /** True when a favorites API URL is configured; false means reads return empty and writes throw. */
  readonly enabled: boolean;
  list: (token: string) => Promise<FavoritesListResponse>;
  add: (placeSlug: string, token: string) => Promise<void>;
  remove: (placeSlug: string, token: string) => Promise<void>;
}

// Returned when VITE_REVIEWS_API_URL is unset (favorites share the reviews
// API host). Mirrors NullReviewsSource: reads no-op, writes throw — callers
// gate the save affordance behind `enabled`.
class NullFavoritesSource implements FavoritesSource {
  readonly enabled = false;

  async list(): Promise<FavoritesListResponse> {
    return { favorites: [] };
  }

  async add(): Promise<void> {
    throw new Error("Favorites API is not configured (VITE_REVIEWS_API_URL is unset).");
  }

  async remove(): Promise<void> {
    throw new Error("Favorites API is not configured (VITE_REVIEWS_API_URL is unset).");
  }
}

class RemoteFavoritesSource implements FavoritesSource {
  readonly enabled = true;
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  async list(token: string): Promise<FavoritesListResponse> {
    const { data } = await axios.get(`${this.baseUrl}/favorites`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return favoritesListResponseSchema.parse(data);
  }

  async add(placeSlug: string, token: string): Promise<void> {
    await axios.put(`${this.baseUrl}/favorites/${placeSlug}`, undefined, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async remove(placeSlug: string, token: string): Promise<void> {
    await axios.delete(`${this.baseUrl}/favorites/${placeSlug}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}

export function createFavoritesService(apiUrl?: string): FavoritesSource {
  if (apiUrl) return new RemoteFavoritesSource(apiUrl);
  return new NullFavoritesSource();
}
