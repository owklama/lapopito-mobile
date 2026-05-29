import { useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FilterSheet } from "@/components/shared/filter-sheet";
import { PlaceCard } from "@/components/shared/place-card";
import { SearchHeader } from "@/components/shared/search-header";
import { useFilteredPlaces } from "@/hooks/use-filtered-places";
import { t } from "@/i18n";
import { useColors } from "@/theme/use-colors";

export default function ListScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { places, allPlaces, isLoading, error } = useFilteredPlaces();

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      <SearchHeader onOpenFilters={() => setFiltersOpen(true)} />

      {isLoading ? (
        <View className="flex-1 items-center justify-center gap-3">
          <ActivityIndicator color={colors.primary} />
          <Text className="text-[14px] text-muted">{t("results.loading")}</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-[17px] font-semibold text-ink">{t("results.errorTitle")}</Text>
          <Text className="mt-1 text-center text-[14px] text-muted">{t("results.errorHint")}</Text>
        </View>
      ) : (
        <FlatList
          data={places}
          keyExtractor={(p) => p.slug}
          renderItem={({ item }) => <PlaceCard place={item} />}
          contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: insets.bottom + 24 }}
          ListHeaderComponent={
            <Text className="px-1 pb-1 text-[13px] text-muted">
              {t("results.meta", { shown: places.length, total: allPlaces.length })}
            </Text>
          }
          ListEmptyComponent={
            <View className="mt-24 items-center px-8">
              <Text className="text-[17px] font-semibold text-ink">{t("results.emptyTitle")}</Text>
              <Text className="mt-1 text-center text-[14px] text-muted">{t("results.emptyHint")}</Text>
            </View>
          }
          keyboardDismissMode="on-drag"
        />
      )}

      <FilterSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} />
    </View>
  );
}
