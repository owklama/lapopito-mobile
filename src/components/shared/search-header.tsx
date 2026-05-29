import { Search, SlidersHorizontal, X } from "lucide-react-native";
import { I18nManager, Pressable, Text, TextInput, View } from "react-native";

import { t } from "@/i18n";
import { selectActiveFilterCount, useFiltersStore } from "@/stores/filters-store";
import { useColors } from "@/theme/use-colors";

// Pill search bar + filter orb. The filter orb shows a Rausch count badge when
// any filter is active. Lives at the top of both the list and map surfaces.
export function SearchHeader({ onOpenFilters }: { onOpenFilters: () => void }) {
  const colors = useColors();
  const search = useFiltersStore((s) => s.search);
  const setSearch = useFiltersStore((s) => s.setSearch);
  const activeCount = useFiltersStore(selectActiveFilterCount);

  return (
    <View className="flex-row items-center gap-2 px-4 py-2">
      <View className="flex-1 flex-row items-center gap-2 rounded-full border border-hairline bg-canvas px-4 py-2.5 shadow-sm">
        <Search size={18} color={colors.muted} strokeWidth={2.25} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t("search.placeholder")}
          placeholderTextColor={colors.mutedSoft}
          className="flex-1 text-[15px] text-ink"
          style={{ textAlign: I18nManager.isRTL ? "right" : "left" }}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")} hitSlop={8}>
            <X size={16} color={colors.muted} />
          </Pressable>
        )}
      </View>

      <Pressable
        onPress={onOpenFilters}
        className="h-11 w-11 items-center justify-center rounded-full border border-hairline bg-canvas shadow-sm"
      >
        <SlidersHorizontal size={19} color={colors.ink} strokeWidth={2.25} />
        {activeCount > 0 && (
          <View className="absolute -end-1 -top-1 h-5 w-5 items-center justify-center rounded-full bg-primary">
            <Text className="text-[11px] font-bold text-on-primary">{activeCount}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}
