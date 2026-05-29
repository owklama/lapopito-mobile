import { env } from "@/config/env";
import { createFavoritesService } from "./favorites-service";
import { createPlacesService } from "./places-service";
import { createReviewsService } from "./reviews-service";

// Singletons wired from env. Places always come from the bundled JSON (no
// remote places API exists), so we never pass a URL to createPlacesService.
// Reviews + favorites share the one Hono API host (EXPO_PUBLIC_REVIEWS_API_URL);
// when unset they degrade to the Null sources (reads empty, writes disabled).
export const placesService = createPlacesService();
export const reviewsService = createReviewsService(env.reviewsApiUrl);
export const favoritesService = createFavoritesService(env.reviewsApiUrl);

export type { PlacesSource } from "./places-service";
export type { ReviewsSource } from "./reviews-service";
export type { FavoritesSource } from "./favorites-service";
