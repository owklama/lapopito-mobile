import { z } from "zod";

export const placeCategorySchema = z.enum([
  "cafe",
  "library",
  "coworking",
  "university",
  "community",
  "other",
]);

export type PlaceCategory = z.infer<typeof placeCategorySchema>;

export const dataConfidenceSchema = z.enum(["high", "medium", "low"]);
export type DataConfidence = z.infer<typeof dataConfidenceSchema>;

export const triStateSchema = z.enum(["yes", "maybe", "no", "unknown"]);
export type TriState = z.infer<typeof triStateSchema>;

export const noiseLevelSchema = z.enum(["quiet", "medium", "noisy", "unknown"]);
export type NoiseLevel = z.infer<typeof noiseLevelSchema>;

export const outletsLevelSchema = z.enum(["good", "limited", "none", "unknown"]);
export type OutletsLevel = z.infer<typeof outletsLevelSchema>;

export const priceLevelSchema = z.enum(["low", "medium", "high"]);
export type PriceLevel = z.infer<typeof priceLevelSchema>;

export const considerationCategorySchema = z.enum([
  "shabbat",
  "etiquette",
  "timing",
  "access",
  "facilities",
  "payment",
  "watch_out",
  "good_to_know",
]);
export type ConsiderationCategory = z.infer<typeof considerationCategorySchema>;

export const considerationSchema = z.object({
  category: considerationCategorySchema,
  note_he: z.string(),
  note_en: z.string().optional(),
});
export type Consideration = z.infer<typeof considerationSchema>;

export const sourceSchema = z.object({
  type: z.enum([
    "google_business",
    "google_review_signal",
    "article",
    "official_site",
    "manual_research",
  ]),
  title: z.string(),
  title_en: z.string().optional(),
  url: z.string().url().optional(),
  notes_he: z.string().optional(),
  notes_en: z.string().optional(),
  // Structured fields for google_review_signal. Highlights must capture signal
  // that the workspace scoreboard cannot — vibe, service, food, specific
  // amenities, or distinctive verbatim phrasing. Never restate wifi/outlets/
  // noise/laptop/calls/groups/price; those are already shown above.
  rating: z.number().min(0).max(5).optional(),
  review_count: z.number().int().nonnegative().optional(),
  highlights_he: z.array(z.string()).optional(),
  highlights_en: z.array(z.string()).optional(),
  concerns_he: z.array(z.string()).optional(),
  concerns_en: z.array(z.string()).optional(),
  updated_at: z.string().optional(),
});

export type Source = z.infer<typeof sourceSchema>;

export const placeSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name_he: z.string(),
  name_en: z.string().optional(),
  category: placeCategorySchema,
  neighborhood_he: z.string(),
  neighborhood_en: z.string().optional(),
  address_he: z.string(),
  address_en: z.string().optional(),
  city_he: z.string().default("תל אביב-יפו"),
  city_en: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  opening_hours_he: z.string().optional(),
  opening_hours_en: z.string().optional(),
  open_on_shabbat: z.boolean().default(false),
  phone: z.string().optional(),
  website: z.string().url().optional(),
  google_maps_url: z.string().url().optional(),
  waze_url: z.string().url().optional(),
  google_place_id: z.string().optional(),
  requires_payment: z.boolean().default(false),

  workspace: z.object({
    overall_score: z.number().min(0).max(5),
    wifi: triStateSchema,
    outlets: outletsLevelSchema,
    noise: noiseLevelSchema,
    laptop_friendly: triStateSchema,
    good_for_calls: triStateSchema,
    good_for_groups: triStateSchema,
    price_level: priceLevelSchema,
  }),

  tags_he: z.array(z.string()).default([]),
  tags_en: z.array(z.string()).optional(),
  curator_note_he: z.string(),
  curator_note_en: z.string().optional(),
  considerations: z.array(considerationSchema).default([]),
  data_confidence: dataConfidenceSchema,
  sources: z.array(sourceSchema).default([]),
});

export type Place = z.infer<typeof placeSchema>;

export const placesSchema = z.array(placeSchema);
