import { useAuth, useUser } from "@clerk/clerk-expo";
import { router } from "expo-router";
import { LogOut, PenLine, Settings, Star } from "lucide-react-native";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GoogleSignInButton } from "@/components/shared/google-sign-in-button";
import { env } from "@/config/env";
import { useMyReviewStats } from "@/hooks/use-reviews";
import { t } from "@/i18n";
import { useColors } from "@/theme/use-colors";

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 24, paddingBottom: insets.bottom + 24 }}
      >
        <View className="flex-row items-center justify-between">
          <Text className="text-[26px] font-bold text-ink">{t("account.title")}</Text>
          <Pressable
            onPress={() => router.push("/settings")}
            hitSlop={8}
            accessibilityLabel={t("settings.heading")}
            className="h-10 w-10 items-center justify-center rounded-full active:bg-surface-soft"
          >
            <Settings size={22} color={colors.ink} strokeWidth={2} />
          </Pressable>
        </View>
        {/* The provider is only mounted when a Clerk key exists; branch on the
            same build-time constant so Clerk hooks below never run unguarded. */}
        {env.clerkPublishableKey ? <AccountBody /> : <NotConfigured />}
      </ScrollView>
    </View>
  );
}

function NotConfigured() {
  return (
    <View className="items-center justify-center px-4 py-8">
      <Text className="text-center text-[14px] text-muted">{t("review.serviceDisabled")}</Text>
    </View>
  );
}

function AccountBody() {
  const colors = useColors();
  const { isSignedIn, user } = useUser();
  const { signOut } = useAuth();
  const { data: stats } = useMyReviewStats();

  if (!isSignedIn) {
    return (
      <View className="gap-4">
        <View className="items-center gap-3 rounded-lg border border-hairline-soft bg-surface-soft px-6 py-8">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Star size={28} color={colors.primary} strokeWidth={2} />
          </View>
          <Text className="text-center text-[18px] font-semibold text-ink">
            {t("account.guestTitle")}
          </Text>
          <Text className="text-center text-[14px] leading-relaxed text-muted">
            {t("account.guestBody")}
          </Text>
        </View>
        <GoogleSignInButton />
      </View>
    );
  }

  const name = user?.fullName ?? user?.firstName ?? "";
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const initial = (name || email || "?").trim().charAt(0).toUpperCase();

  return (
    <View className="gap-5">
      <View className="flex-row items-center gap-3">
        <View className="h-14 w-14 items-center justify-center rounded-full bg-ink">
          <Text className="text-[22px] font-bold text-canvas">{initial}</Text>
        </View>
        <View className="min-w-0 flex-1">
          {name ? <Text className="text-[18px] font-semibold text-ink">{name}</Text> : null}
          <Text className="text-[14px] text-muted" numberOfLines={1}>
            {email}
          </Text>
        </View>
      </View>

      <View className="flex-row gap-3">
        <StatTile
          icon={<PenLine size={18} color={colors.primary} strokeWidth={2.25} />}
          value={String(stats?.count ?? 0)}
          label={t("account.myReviews")}
        />
        <StatTile
          icon={<Star size={18} color={colors.primary} strokeWidth={2.25} />}
          value={stats?.avg_score != null ? stats.avg_score.toFixed(1) : "—"}
          label={t("account.avgScore", { value: "" }).trim()}
        />
      </View>

      <Pressable
        onPress={() => signOut()}
        className="flex-row items-center justify-center gap-2 rounded-full border border-hairline py-3.5 active:bg-surface-soft"
      >
        <LogOut size={18} color={colors.errorText} strokeWidth={2.25} />
        <Text className="text-[16px] font-semibold text-error-text">{t("account.signOut")}</Text>
      </Pressable>
    </View>
  );
}

function StatTile({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode;
  value: string;
  label: string;
}) {
  return (
    <View className="flex-1 items-center gap-1 rounded-lg border border-hairline-soft bg-surface-soft py-5">
      {icon}
      <Text className="text-[24px] font-bold text-ink">{value}</Text>
      <Text className="text-[13px] text-muted">{label}</Text>
    </View>
  );
}
