import { Text, View } from "react-native";

import { LaptopitoStar } from "@/components/shared/laptopito-star";
import { laptopitoScoreBreakdown, type MarketStats } from "@/lib/place-scores";
import { categoryIcon } from "@/lib/category-icon";
import { useColors } from "@/theme/use-colors";
import type { Place } from "@/types/place";
import type { ReviewAggregate } from "@/types/review";

// Compact map pin. Shows the Laptopito score when the place has one (star +
// value), else falls back to the category glyph. White chip, Rausch hairline —
// reads against both street and satellite tiles.
export function PlaceMarker({
  place,
  aggregate,
  stats,
}: {
  place: Place;
  aggregate?: ReviewAggregate;
  stats?: MarketStats;
}) {
  const colors = useColors();
  const breakdown = laptopitoScoreBreakdown(place, aggregate, stats);
  const value10 = breakdown.value === null ? null : breakdown.value * 2;
  const CategoryIcon = categoryIcon[place.category];

  return (
    <View className="flex-row items-center gap-1 rounded-full border border-primary/40 bg-canvas px-2 py-1 shadow-sm">
      {value10 === null ? (
        <CategoryIcon size={13} color={colors.primary} strokeWidth={2.5} />
      ) : (
        <>
          <LaptopitoStar size={12} />
          <Text className="text-[13px] font-bold text-ink">{value10.toFixed(1)}</Text>
        </>
      )}
    </View>
  );
}
