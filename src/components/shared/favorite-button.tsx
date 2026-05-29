import { Heart } from "lucide-react-native";
import { Alert, Pressable } from "react-native";
import { router } from "expo-router";

import { t } from "@/i18n";
import { useFavorites, useToggleFavorite } from "@/hooks/use-favorites";
import { cn } from "@/lib/cn";
import { useColors } from "@/theme/use-colors";

interface FavoriteButtonProps {
  placeSlug: string;
  size?: "sm" | "md";
  /** Floating variant sits on top of media with a translucent white chip. */
  floating?: boolean;
}

// Heart toggle with optimistic update (via useToggleFavorite). When the user
// can't favorite yet (signed out or no API configured) tapping nudges them to
// the account tab to sign in instead of silently failing.
export function FavoriteButton({ placeSlug, size = "md", floating = false }: FavoriteButtonProps) {
  const colors = useColors();
  const { isFavorite, canFavorite } = useFavorites();
  const toggle = useToggleFavorite();
  const active = isFavorite(placeSlug);
  const dimension = size === "sm" ? 28 : 36;
  const icon = size === "sm" ? 16 : 20;

  function onPress() {
    if (!canFavorite) {
      Alert.alert(t("account.guestTitle"), t("account.guestBody"), [
        { text: t("common.cancel"), style: "cancel" },
        { text: t("account.signIn"), onPress: () => router.push("/account") },
      ]);
      return;
    }
    toggle.mutate({ slug: placeSlug, next: !active });
  }

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={active ? t("favorite.remove") : t("favorite.save")}
      style={{ width: dimension, height: dimension }}
      className={cn(
        "items-center justify-center rounded-full",
        floating && "bg-canvas/90 shadow-sm",
      )}
    >
      <Heart
        size={icon}
        color={active ? colors.primary : floating ? colors.ink : colors.muted}
        fill={active ? colors.primary : "transparent"}
        strokeWidth={2.25}
      />
    </Pressable>
  );
}
