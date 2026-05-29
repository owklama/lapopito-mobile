import { router, useLocalSearchParams } from "expo-router";
import { Trash2, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  I18nManager,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GoogleSignInButton } from "@/components/shared/google-sign-in-button";
import { env } from "@/config/env";
import { useAuthSafe } from "@/hooks/use-auth-safe";
import { usePlaceBySlug } from "@/hooks/use-places";
import { useDeleteReview, useMyReview, useUpsertReview } from "@/hooks/use-reviews";
import { t } from "@/i18n";
import { placeName } from "@/i18n/place-fields";
import { cn } from "@/lib/cn";
import { reviewsService } from "@/services";
import { useColors } from "@/theme/use-colors";
import type { ReviewAxis, ReviewScores } from "@/types/review";

const AXES: ReviewAxis[] = ["laptop", "wifi", "outlets", "quiet"];
const MAX_COMMENT = 400;

export default function ReviewModalScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data: place } = usePlaceBySlug(slug);
  const name = place ? placeName(place) : "";

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center justify-between border-b border-hairline-soft px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={8} className="h-9 w-9 items-center justify-center">
          <X size={22} color={colors.ink} />
        </Pressable>
        <Text numberOfLines={1} className="flex-1 text-center text-[16px] font-semibold text-ink">
          {t("review.title", { name })}
        </Text>
        <View className="w-9" />
      </View>

      {!reviewsService.enabled ? (
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-center text-[14px] text-muted">{t("review.serviceDisabled")}</Text>
        </View>
      ) : (
        <ReviewBody slug={slug} name={name} />
      )}
    </View>
  );
}

function ReviewBody({ slug, name }: { slug: string; name: string }) {
  const { isSignedIn } = useAuthSafe();

  if (!isSignedIn) {
    return (
      <View className="flex-1 items-center justify-center gap-5 px-8">
        <Text className="text-center text-[16px] leading-relaxed text-body">
          {t("review.signInNudge", { name })}
        </Text>
        {env.clerkPublishableKey ? (
          <View className="w-full max-w-xs">
            <GoogleSignInButton label={t("review.continueWithGoogle")} />
          </View>
        ) : null}
        <Pressable onPress={() => router.back()}>
          <Text className="text-[14px] text-muted">{t("review.maybeLater")}</Text>
        </Pressable>
      </View>
    );
  }

  return <ReviewForm slug={slug} />;
}

function ReviewForm({ slug }: { slug: string }) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const { data: existing, isLoading } = useMyReview(slug);
  const upsert = useUpsertReview(slug);
  const remove = useDeleteReview(slug);

  const [scores, setScores] = useState<ReviewScores>({
    laptop: null,
    wifi: null,
    outlets: null,
    quiet: null,
  });
  const [comment, setComment] = useState("");

  // Seed the form from any existing review once it loads.
  useEffect(() => {
    if (existing) {
      setScores(existing.scores);
      setComment(existing.comment_he ?? "");
    }
  }, [existing]);

  const hasAny = AXES.some((a) => scores[a] !== null);

  function submit() {
    if (!hasAny) {
      Alert.alert(t("review.rateAtLeastOne"));
      return;
    }
    upsert.mutate(
      { scores, comment_he: comment.trim() || null },
      { onSuccess: () => router.back() },
    );
  }

  function confirmDelete() {
    Alert.alert(t("review.deleteReview"), undefined, [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("review.deleteReview"),
        style: "destructive",
        onPress: () => remove.mutate(undefined, { onSuccess: () => router.back() }),
      },
    ]);
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1"
    >
      <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }} keyboardShouldPersistTaps="handled">
        <Text className="text-[17px] font-semibold text-ink">{t("review.tellUsHeading")}</Text>

        {AXES.map((axis) => (
          <AxisRating
            key={axis}
            label={t(`review.axisLabels.${axis}`)}
            value={scores[axis]}
            onChange={(v) => setScores((s) => ({ ...s, [axis]: v }))}
          />
        ))}

        <View className="gap-2">
          <Text className="text-[15px] font-semibold text-ink">
            {t("review.optional")}
          </Text>
          <TextInput
            value={comment}
            onChangeText={(v) => setComment(v.slice(0, MAX_COMMENT))}
            placeholder={t("review.commentPlaceholder")}
            placeholderTextColor={colors.mutedSoft}
            multiline
            className="min-h-24 rounded-md border border-hairline bg-canvas p-3 text-[15px] text-ink"
            style={{ textAlign: I18nManager.isRTL ? "right" : "left", textAlignVertical: "top" }}
          />
          <Text className="text-end text-[12px] text-muted">
            {t("review.characterCount", { count: comment.length, max: MAX_COMMENT })}
          </Text>
        </View>
      </ScrollView>

      <View
        className="gap-3 border-t border-hairline-soft px-5 pt-3"
        style={{ paddingBottom: insets.bottom + 12 }}
      >
        <Pressable
          onPress={submit}
          disabled={upsert.isPending}
          className={cn(
            "flex-row items-center justify-center rounded-full py-3.5",
            upsert.isPending ? "bg-primary-disabled" : "bg-primary active:bg-primary-active",
          )}
        >
          {upsert.isPending ? (
            <ActivityIndicator size="small" color={colors.onPrimary} />
          ) : (
            <Text className="text-[16px] font-semibold text-on-primary">
              {existing ? t("review.update") : t("review.publish")}
            </Text>
          )}
        </Pressable>
        {existing ? (
          <Pressable onPress={confirmDelete} className="flex-row items-center justify-center gap-2 py-1">
            <Trash2 size={16} color={colors.errorText} strokeWidth={2.25} />
            <Text className="text-[14px] font-medium text-error-text">{t("review.deleteReview")}</Text>
          </Pressable>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

// 0–10 rating row with a "skip" (null) state. The selected value fills Rausch;
// tapping the active value again clears it back to "not rated".
function AxisRating({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
}) {
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between">
        <Text className="text-[15px] font-semibold text-ink">{label}</Text>
        <Text className="text-[13px] text-muted">
          {value === null ? t("review.notRated") : `${value}/10`}
        </Text>
      </View>
      <View className="flex-row flex-wrap gap-1.5">
        {Array.from({ length: 11 }, (_, n) => {
          const active = value === n;
          return (
            <Pressable
              key={n}
              onPress={() => onChange(active ? null : n)}
              className={cn(
                "h-9 w-9 items-center justify-center rounded-full border",
                active ? "border-primary bg-primary" : "border-hairline bg-canvas",
              )}
            >
              <Text className={cn("text-[14px] font-semibold", active ? "text-on-primary" : "text-body")}>
                {n}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
