// Localizes catalog *data* (place name, neighborhood, address, curator note,
// tags, considerations, source titles). UI chrome is handled separately by
// `t()` + he.ts/en.ts; enum labels by src/lib/enums.ts. The catalog is authored
// in Hebrew with partial `*_en` backfill, so the rule is: in English, prefer a
// non-empty `*_en` value, otherwise fall back to the Hebrew value (so the UI is
// never empty mid-backfill). Ported from the web app's src/i18n/place-fields.ts,
// adapted to read the active language from getActiveLang() instead of i18next.
import { getActiveLang } from "@/i18n";
import type { Consideration, Place, Source } from "@/types/place";
import { cityEnglish, neighborhoodEnglish } from "./place-locations";

function isEn(): boolean {
  return getActiveLang() === "en";
}

function preferEn<T>(en: T | undefined, he: T, isPresent: (v: T) => boolean): T {
  if (isEn() && en !== undefined && isPresent(en)) return en;
  return he;
}

const isNonEmptyString = (v: string) => v.length > 0;
const isNonEmptyArray = <T,>(v: readonly T[]) => v.length > 0;

export function placeName(place: Place): string {
  return preferEn(place.name_en, place.name_he, isNonEmptyString);
}

export function placeAddress(place: Place): string {
  return preferEn(place.address_en, place.address_he, isNonEmptyString);
}

export function placeNeighborhood(place: Place): string {
  if (isEn()) {
    if (place.neighborhood_en && place.neighborhood_en.length > 0) return place.neighborhood_en;
    const mapped = neighborhoodEnglish(place.neighborhood_he);
    if (mapped) return mapped;
  }
  return place.neighborhood_he;
}

export function placeCity(place: Place): string {
  if (isEn()) {
    if (place.city_en && place.city_en.length > 0) return place.city_en;
    const mapped = cityEnglish(place.city_he);
    if (mapped) return mapped;
  }
  return place.city_he;
}

export function placeCuratorNote(place: Place): string {
  return preferEn(place.curator_note_en, place.curator_note_he, isNonEmptyString);
}

export function placeTags(place: Place): string[] {
  return preferEn(place.tags_en, place.tags_he, isNonEmptyArray);
}

export function considerationNote(c: Consideration): string {
  return preferEn(c.note_en, c.note_he, isNonEmptyString);
}

export function sourceTitle(s: Source): string {
  return preferEn(s.title_en, s.title, isNonEmptyString);
}
