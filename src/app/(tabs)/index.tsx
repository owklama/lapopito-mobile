import { router } from "expo-router";
import { Crosshair } from "lucide-react-native";
import { useRef, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FilterSheet } from "@/components/shared/filter-sheet";
import { PlaceMarker } from "@/components/shared/place-marker";
import { SearchHeader } from "@/components/shared/search-header";
import { env } from "@/config/env";
import { useFilteredPlaces } from "@/hooks/use-filtered-places";
import { useReviewsBundle } from "@/hooks/use-reviews";
import { t } from "@/i18n";
import { TEL_AVIV_REGION } from "@/lib/map-constants";
import { useThemeStore } from "@/stores/theme-store";
import { useColors } from "@/theme/use-colors";

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const scheme = useThemeStore((s) => s.scheme);
  const mapRef = useRef<MapView>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { places } = useFilteredPlaces();
  const { aggregates, stats } = useReviewsBundle();

  // Reuse the web app's cloud-styled map. The custom style lives in Google
  // Cloud Console keyed by these Map IDs; dark falls back to the light ID when
  // no dark ID is configured. Ignored unless the Google provider is active.
  const googleMapId =
    scheme === "dark"
      ? (env.googleMapsMapIdDark ?? env.googleMapsMapId)
      : env.googleMapsMapId;

  function recenter() {
    mapRef.current?.animateToRegion(TEL_AVIV_REGION as Region, 400);
  }

  if (Platform.OS === "web") {
    return (
      <View className="flex-1 items-center justify-center bg-surface-soft px-8">
        <Text className="text-center text-[15px] text-muted">{t("map.mapUnavailable")}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-canvas">
      <MapView
        // Cloud styling is bound at map init, so remount when the theme's Map
        // ID changes — same approach as the web app.
        key={googleMapId ?? "default"}
        ref={mapRef}
        style={{ flex: 1 }}
        // Use Google tiles only when a native key is configured; otherwise fall
        // back to the platform default (Apple Maps on iOS) so the map still
        // renders during setup.
        provider={env.googleMapsApiKey ? PROVIDER_GOOGLE : undefined}
        // Cloud-based custom style (same Map ID as the web app). No-op without
        // the Google provider.
        googleMapId={googleMapId}
        userInterfaceStyle={scheme}
        initialRegion={TEL_AVIV_REGION as Region}
        showsUserLocation
        showsMyLocationButton={false}
        toolbarEnabled={false}
      >
        {places.map((place) => (
          <Marker
            key={place.slug}
            coordinate={{ latitude: place.latitude, longitude: place.longitude }}
            onPress={() => router.push(`/place/${place.slug}`)}
            tracksViewChanges={false}
          >
            <PlaceMarker place={place} aggregate={aggregates[place.slug]} stats={stats} />
          </Marker>
        ))}
      </MapView>

      {/* Floating search + filters over the map */}
      <View className="absolute inset-x-0" style={{ top: insets.top }} pointerEvents="box-none">
        <SearchHeader onOpenFilters={() => setFiltersOpen(true)} />
      </View>

      <Pressable
        onPress={recenter}
        accessibilityLabel={t("map.recenterTelAviv")}
        className="absolute end-4 h-12 w-12 items-center justify-center rounded-full bg-canvas shadow-md"
        style={{ bottom: insets.bottom + 24 }}
      >
        <Crosshair size={22} color={colors.ink} strokeWidth={2.25} />
      </Pressable>

      <FilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} />
    </View>
  );
}
