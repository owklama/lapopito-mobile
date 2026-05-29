import { useQuery } from "@tanstack/react-query";
import { placesService } from "@/services";

export function usePlaces() {
  return useQuery({
    queryKey: ["places"],
    queryFn: () => placesService.listPlaces(),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePlaceBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: ["place", slug],
    queryFn: () => (slug ? placesService.getPlaceBySlug(slug) : null),
    enabled: Boolean(slug),
    // Mirror `usePlaces` so re-opening the detail panel within five minutes
    // hits the cache rather than firing a fresh round-trip.
    staleTime: 5 * 60 * 1000,
  });
}
