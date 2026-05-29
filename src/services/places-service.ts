import axios from "axios";
import { placeSchema, placesSchema, type Place } from "@/types/place";
import rawPlaces from "@/data/places.json";

export interface PlacesSource {
  listPlaces: () => Promise<Place[]>;
  getPlaceBySlug: (slug: string) => Promise<Place | null>;
}

class StaticJsonPlacesSource implements PlacesSource {
  private cache: Place[] | null = null;

  private load(): Place[] {
    if (this.cache) return this.cache;
    this.cache = placesSchema.parse(rawPlaces);
    return this.cache;
  }

  async listPlaces() {
    return this.load();
  }

  async getPlaceBySlug(slug: string) {
    return this.load().find((p) => p.slug === slug) ?? null;
  }
}

class RemoteApiPlacesSource implements PlacesSource {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
  }

  async listPlaces() {
    const { data } = await axios.get(`${this.baseUrl}/places`);
    return placesSchema.parse(data);
  }

  async getPlaceBySlug(slug: string) {
    try {
      const { data } = await axios.get(`${this.baseUrl}/places/${slug}`);
      return placeSchema.parse(data);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) return null;
      throw err;
    }
  }
}

export function createPlacesService(remoteApiUrl?: string): PlacesSource {
  if (remoteApiUrl) return new RemoteApiPlacesSource(remoteApiUrl);
  return new StaticJsonPlacesSource();
}
