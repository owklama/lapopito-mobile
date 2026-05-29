import { Heart } from "lucide-react-native";
import { useMemo } from "react";
import { FlatList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GoogleSignInButton } from "@/components/shared/google-sign-in-button";
import { PlaceCard } from "@/components/shared/place-card";
import { env } from "@/config/env";
import { useFavorites } from "@/hooks/use-favorites";
import { usePlaces } from "@/hooks/use-places";
import { t } from "@/i18n";
import { useColors } from "@/theme/use-colors";

export default function SavedScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { data: places } = usePlaces();
  const { slugSet, canFavorite } = useFavorites();

  const saved = useMemo(
    () => (places ?? []).filter((p) => slugSet.has(p.slug)),
    [places, slugSet],
  );

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      <View className="px-5 py-3">
        <Text className="text-[26px] font-bold text-ink">{t("saved.title")}</Text>
      </View>

      {!canFavorite ? (
        <View className="flex-1 items-center justify-center gap-4 px-8">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Heart size={28} color={colors.primary} strokeWidth={2} />
          </View>
          <Text className="text-center text-[18px] font-semibold text-ink">
            {t("saved.signInTitle")}
          </Text>
          <Text className="text-center text-[14px] leading-relaxed text-muted">
            {t("saved.signInBody")}
          </Text>
          {env.clerkPublishableKey ? (
            <View className="mt-2 w-full max-w-xs">
              <GoogleSignInButton />
            </View>
          ) : null}
        </View>
      ) : (
        <FlatList
          data={saved}
          keyExtractor={(p) => p.slug}
          renderItem={({ item }) => <PlaceCard place={item} />}
          contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: insets.bottom + 24 }}
          ListEmptyComponent={
            <View className="mt-24 items-center px-8">
              <Heart size={40} color={colors.hairline} strokeWidth={1.75} />
              <Text className="mt-4 text-[17px] font-semibold text-ink">
                {t("saved.emptyTitle")}
              </Text>
              <Text className="mt-1 text-center text-[14px] text-muted">{t("saved.emptyBody")}</Text>
            </View>
          }
        />
      )}
    </View>
  );
}
