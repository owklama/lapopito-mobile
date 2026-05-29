import { z } from "zod";

export const favoriteSchema = z.object({
  place_slug: z.string(),
  created_at: z.string(),
});
export type Favorite = z.infer<typeof favoriteSchema>;

export const favoritesListResponseSchema = z.object({
  favorites: z.array(favoriteSchema),
});
export type FavoritesListResponse = z.infer<typeof favoritesListResponseSchema>;

export const favoriteMutationResponseSchema = z.object({
  favorited: z.boolean(),
});
export type FavoriteMutationResponse = z.infer<typeof favoriteMutationResponseSchema>;
