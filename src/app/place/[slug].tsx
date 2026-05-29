import { router, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  Headphones,
  Info,
  MapPin,
  Navigation,
  PenLine,
  Phone,
  Plug,
  Users,
  Volume2,
  Wifi,
} from "lucide-react-native";
import { ActivityIndicator, I18nManager, Linking, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FavoriteButton } from "@/components/shared/favorite-button";
import { OpeningStatusInline } from "@/components/shared/opening-status";
import { PlaceIllustration } from "@/components/shared/place-illustration";
import { ScoreBoard } from "@/components/shared/score-board";
import { ScorePill } from "@/components/shared/score-pill";
import { usePlaceBySlug } from "@/hooks/use-places";
import { useReviewsBundle } from "@/hooks/use-reviews";
import { t } from "@/i18n";
import {
  considerationNote,
  placeAddress,
  placeCuratorNote,
  placeName,
  placeNeighborhood,
  placeTags,
  sourceTitle,
} from "@/i18n/place-fields";
import {
  dataConfidenceLabelHe,
  noiseLabelHe,
  outletsLabelHe,
  placeCategoryLabelHe,
  triStateLabelHe,
} from "@/lib/enums";
import { useColors } from "@/theme/use-colors";
import type { Place } from "@/types/place";

export default function PlaceDetailScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data: place, isLoading } = usePlaceBySlug(slug);
  const { aggregates, stats } = useReviewsBundle();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  if (!place) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas px-8" style={{ paddingTop: insets.top }}>
        <Text className="text-[16px] text-muted">{t("results.emptyTitle")}</Text>
        <Pressable onPress={() => router.back()} className="mt-4">
          <Text className="text-[15px] font-semibold text-primary">{t("common.back")}</Text>
        </Pressable>
      </View>
    );
  }

  const aggregate = aggregates[place.slug];
  const tags = placeTags(place);

  return (
    <View className="flex-1 bg-canvas">
      {/* Floating top bar */}
      <View
        className="absolute inset-x-0 z-10 flex-row items-center justify-between px-4 pb-2"
        style={{ paddingTop: insets.top + 4 }}
        pointerEvents="box-none"
      >
        <Pressable
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full bg-canvas/95 shadow-md"
        >
          {I18nManager.isRTL ? (
            <ArrowRight size={22} color={colors.ink} />
          ) : (
            <ArrowLeft size={22} color={colors.ink} />
          )}
        </Pressable>
        <View className="rounded-full bg-canvas/95 shadow-md">
          <FavoriteButton placeSlug={place.slug} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}>
        {/* Hero */}
        <PlaceIllustration category={place.category} size={240} rounded="rounded-none" fullWidth />

        <View className="px-5 pt-4">
          <Text className="text-[24px] font-bold text-ink">{placeName(place)}</Text>
          <View className="mt-1.5 flex-row flex-wrap items-center gap-x-2 gap-y-1">
            <Text className="text-[14px] text-muted">{placeCategoryLabelHe(place.category)}</Text>
            <Text className="text-hairline">·</Text>
            <View className="flex-row items-center gap-1">
              <MapPin size={13} color={colors.muted} strokeWidth={2.25} />
              <Text className="text-[14px] text-muted">{placeNeighborhood(place)}</Text>
            </View>
            {place.requires_payment && (
              <View className="rounded-xs bg-surface-strong px-1.5 py-0.5">
                <Text className="text-[11px] font-bold text-muted">{t("paid.label")}</Text>
              </View>
            )}
          </View>
          <Text className="mt-1 text-[14px] text-muted">{placeAddress(place)}</Text>
          <OpeningStatusInline value={place.opening_hours_he} />

          {/* Score header */}
          <View className="mt-4 flex-row items-center justify-between rounded-md border border-hairline-soft p-3">
            <View>
              <Text className="text-[13px] text-muted">{t("score.laptopitoScore")}</Text>
              <Text className="mt-0.5 text-[13px] text-muted">
                {t("score.reviewsCount", { count: aggregate?.count ?? 0 })}
              </Text>
            </View>
            <ScorePill place={place} aggregate={aggregate} stats={stats} size="md" />
          </View>

          {/* Community board */}
          <View className="mt-3 rounded-md border border-hairline-soft px-2 py-3">
            <ScoreBoard aggregate={aggregate} />
          </View>

          {/* Action row */}
          <View className="mt-4 flex-row gap-2">
            <PrimaryAction
              icon={<PenLine size={18} color={colors.onPrimary} strokeWidth={2.25} />}
              label={t("placeDetail.writeReview")}
              onPress={() => router.push(`/review/${place.slug}`)}
            />
            <NavActions place={place} />
          </View>

          {/* Curator note */}
          <Section title={t("brand.name")}>
            <Text className="text-[15px] leading-relaxed text-body">{placeCuratorNote(place)}</Text>
          </Section>

          {/* Workspace meta */}
          <Section title={t("placeDetail.workSuitability")}>
            <View className="flex-row flex-wrap gap-2">
              <MetaChip
                icon={<Wifi size={15} color={colors.muted} strokeWidth={2.25} />}
                label={t("workspaceMeta.wifi")}
                value={triStateLabelHe(place.workspace.wifi)}
              />
              <MetaChip
                icon={<Plug size={15} color={colors.muted} strokeWidth={2.25} />}
                label={t("workspaceMeta.outlets")}
                value={outletsLabelHe(place.workspace.outlets)}
              />
              <MetaChip
                icon={<Volume2 size={15} color={colors.muted} strokeWidth={2.25} />}
                label={t("workspaceMeta.noise")}
                value={noiseLabelHe(place.workspace.noise)}
              />
              <MetaChip
                icon={<Headphones size={15} color={colors.muted} strokeWidth={2.25} />}
                label={t("workspaceMeta.calls")}
                value={triStateLabelHe(place.workspace.good_for_calls)}
              />
              <MetaChip
                icon={<Users size={15} color={colors.muted} strokeWidth={2.25} />}
                label={t("review.axisLabels.laptop")}
                value={triStateLabelHe(place.workspace.laptop_friendly)}
              />
            </View>
          </Section>

          {/* Tags */}
          {tags.length > 0 && (
            <Section>
              <View className="flex-row flex-wrap gap-2">
                {tags.map((tag) => (
                  <View key={tag} className="rounded-full bg-surface-strong px-3 py-1.5">
                    <Text className="text-[13px] font-medium text-body">{tag}</Text>
                  </View>
                ))}
              </View>
            </Section>
          )}

          {/* Considerations */}
          {place.considerations.length > 0 && (
            <Section title={t("importantToKnow.heading")}>
              <View className="gap-2.5">
                {place.considerations.map((c, i) => (
                  <View key={i} className="flex-row gap-2">
                    <Info size={15} color={colors.muted} strokeWidth={2.25} style={{ marginTop: 2 }} />
                    <Text className="flex-1 text-[14px] leading-relaxed text-body">{considerationNote(c)}</Text>
                  </View>
                ))}
              </View>
            </Section>
          )}

          {/* Sources + confidence */}
          {place.sources.length > 0 && (
            <Section title={t("sources.heading")}>
              <View className="gap-2">
                {place.sources.map((src, i) => (
                  <Pressable
                    key={i}
                    disabled={!src.url}
                    onPress={() => src.url && Linking.openURL(src.url)}
                  >
                    <Text className={src.url ? "text-[14px] text-legal-link underline" : "text-[14px] text-body"}>
                      {sourceTitle(src)}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text className="mt-3 text-[13px] text-muted">
                {dataConfidenceLabelHe(place.data_confidence)} · {place.sources.length}
              </Text>
            </Section>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Section({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <View className="mt-5 border-t border-hairline-soft pt-5">
      {title ? <Text className="mb-3 text-[17px] font-semibold text-ink">{title}</Text> : null}
      {children}
    </View>
  );
}

function MetaChip({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View className="min-w-[30%] flex-row items-center gap-2 rounded-md border border-hairline-soft px-3 py-2">
      {icon}
      <View>
        <Text className="text-[12px] text-muted">{label}</Text>
        <Text className="text-[14px] font-semibold text-ink">{value}</Text>
      </View>
    </View>
  );
}

function PrimaryAction({
  icon,
  label,
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 flex-row items-center justify-center gap-2 rounded-full bg-primary py-3 active:bg-primary-active"
    >
      {icon}
      <Text className="text-[15px] font-semibold text-on-primary">{label}</Text>
    </Pressable>
  );
}

function NavActions({ place }: { place: Place }) {
  const colors = useColors();
  const mapsUrl =
    place.google_maps_url ??
    `https://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`;
  return (
    <View className="flex-row gap-2">
      <Pressable
        onPress={() => Linking.openURL(mapsUrl)}
        className="h-11 w-11 items-center justify-center rounded-full border border-hairline"
      >
        <Navigation size={19} color={colors.ink} strokeWidth={2.25} />
      </Pressable>
      {place.phone ? (
        <Pressable
          onPress={() => Linking.openURL(`tel:${place.phone}`)}
          className="h-11 w-11 items-center justify-center rounded-full border border-hairline"
        >
          <Phone size={19} color={colors.ink} strokeWidth={2.25} />
        </Pressable>
      ) : null}
      {place.website ? (
        <Pressable
          onPress={() => place.website && Linking.openURL(place.website)}
          className="h-11 w-11 items-center justify-center rounded-full border border-hairline"
        >
          <Globe size={19} color={colors.ink} strokeWidth={2.25} />
        </Pressable>
      ) : null}
    </View>
  );
}
