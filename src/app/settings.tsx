import { router } from "expo-router";
import { ArrowLeft, ArrowRight, Moon, Sun } from "lucide-react-native";
import type { ComponentType } from "react";
import { I18nManager, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { changeLanguage, getActiveLang, t, type Lang } from "@/i18n";
import { cn } from "@/lib/cn";
import { useThemeStore } from "@/stores/theme-store";
import type { Scheme } from "@/theme/colors";
import { useColors } from "@/theme/use-colors";

// Appearance + language controls, split out of Account into their own pushed
// screen. Theme switches instantly; language switching reloads the app
// (Hebrew⇄English also flips the layout direction RTL⇄LTR).
export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const scheme = useThemeStore((s) => s.scheme);
  const setScheme = useThemeStore((s) => s.setScheme);
  const lang = getActiveLang();

  return (
    <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center gap-1 border-b border-hairline-soft px-2 py-3">
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          className="h-9 w-9 items-center justify-center"
        >
          {I18nManager.isRTL ? (
            <ArrowRight size={22} color={colors.ink} />
          ) : (
            <ArrowLeft size={22} color={colors.ink} />
          )}
        </Pressable>
        <Text className="text-[18px] font-bold text-ink">{t("settings.heading")}</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 24, paddingBottom: insets.bottom + 24 }}
      >
        <View className="gap-2.5">
          <Text className="text-[14px] font-medium text-muted">{t("settings.appearance")}</Text>
          <Segmented<Scheme>
            value={scheme}
            onChange={setScheme}
            options={[
              { key: "light", label: t("settings.themeLight"), Icon: Sun },
              { key: "dark", label: t("settings.themeDark"), Icon: Moon },
            ]}
          />
        </View>

        <View className="gap-2.5">
          <Text className="text-[14px] font-medium text-muted">{t("settings.language")}</Text>
          <Segmented<Lang>
            value={lang}
            onChange={(next) => void changeLanguage(next)}
            options={[
              { key: "he", label: t("settings.languageHebrew") },
              { key: "en", label: t("settings.languageEnglish") },
            ]}
          />
          <Text className="text-[12px] text-muted-soft">{t("settings.restartNote")}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

type SegIcon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (next: T) => void;
  options: { key: T; label: string; Icon?: SegIcon }[];
}) {
  const colors = useColors();
  return (
    <View className="flex-row gap-2">
      {options.map(({ key, label, Icon }) => {
        const active = key === value;
        return (
          <Pressable
            key={key}
            onPress={() => onChange(key)}
            className={cn(
              "flex-1 flex-row items-center justify-center gap-2 rounded-md border py-3",
              active ? "border-ink bg-ink" : "border-hairline bg-canvas",
            )}
          >
            {Icon ? (
              <Icon size={16} color={active ? colors.canvas : colors.muted} strokeWidth={2.25} />
            ) : null}
            <Text className={cn("text-[15px] font-semibold", active ? "text-canvas" : "text-body")}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
