import { router } from "expo-router";
import { MapPin } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

import { FavoriteButton } from "@/components/shared/favorite-button";
import { OpeningStatusInline } from "@/components/shared/opening-status";
import { PlaceIllustration } from "@/components/shared/place-illustration";
import { ScoreBoard } from "@/components/shared/score-board";
import { ScorePill } from "@/components/shared/score-pill";
import { useReviewsBundle } from "@/hooks/use-reviews";
import { placeCategoryLabelHe } from "@/lib/enums";
import { t } from "@/i18n";
import { placeCuratorNote, placeName, placeNeighborhood } from "@/i18n/place-fields";
import { categoryIcon } from "@/lib/category-icon";
import { useColors } from "@/theme/use-colors";
import type { Place } from "@/types/place";

// List card: tinted illustration + favorite, name (+ paid badge), category ·
// neighborhood, open status, Laptopito pill, curator note, community board.
// Tapping anywhere opens the place detail screen.
export function PlaceCard({ place }: { place: Place }) {
  const colors = useColors();
  const { aggregates, stats } = useReviewsBundle();
  const aggregate = aggregates[place.slug];
  const CategoryIcon = categoryIcon[place.category];

  return (
    <Pressable
      onPress={() => router.push(`/place/${place.slug}`)}
      className="rounded-lg border border-hairline-soft bg-surface-card p-4 active:bg-surface-soft"
    >
      <View className="flex-row items-start gap-3">
        <View className="relative">
          <PlaceIllustration category={place.category} size={80} />
          <View className="absolute start-1 top-1">
            <FavoriteButton placeSlug={place.slug} size="sm" floating />
          </View>
        </View>

        <View className="min-w-0 flex-1">
          <View className="flex-row items-start justify-between gap-2">
            <View className="min-w-0 flex-1">
              <View className="flex-row items-center gap-1.5">
                <Text numberOfLines={1} className="flex-shrink text-[17px] font-semibold text-ink">
                  {placeName(place)}
                </Text>
                {place.requires_payment && (
                  <View className="rounded-xs bg-surface-strong px-1.5 py-0.5">
                    <Text className="text-[11px] font-bold text-muted">{t("paid.label")}</Text>
                  </View>
                )}
              </View>

              <View className="mt-1 flex-row flex-wrap items-center gap-x-1.5">
                <View className="flex-row items-center gap-1">
                  <CategoryIcon size={12} color={colors.muted} strokeWidth={2.25} />
                  <Text className="text-[13px] text-muted">
                    {placeCategoryLabelHe(place.category)}
                  </Text>
                </View>
                <Text className="text-hairline">·</Text>
                <View className="flex-row items-center gap-1">
                  <MapPin size={12} color={colors.muted} strokeWidth={2.25} />
                  <Text className="text-[13px] text-muted">{placeNeighborhood(place)}</Text>
                </View>
              </View>

              <OpeningStatusInline value={place.opening_hours_he} />
            </View>

            <ScorePill place={place} aggregate={aggregate} stats={stats} />
          </View>
        </View>
      </View>

      <Text numberOfLines={2} className="mt-2.5 text-[14px] leading-relaxed text-body">
        {placeCuratorNote(place)}
      </Text>

      <View className="mt-3 rounded-md border border-hairline-soft px-1 py-2.5">
        <ScoreBoard
          aggregate={aggregate}
          onWriteReview={() => router.push(`/review/${place.slug}`)}
        />
      </View>
    </Pressable>
  );
}
