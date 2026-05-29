import {
  BookOpen,
  Clock,
  Headphones,
  Heart,
  Laptop,
  Plug,
  Sparkles,
  Store,
  Sun,
  Users,
  Volume2,
  X,
  type LucideIcon,
} from "lucide-react-native";
import type { ComponentType } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { t } from "@/i18n";
import {
  selectActiveFilterCount,
  useFiltersStore,
  type FilterState,
} from "@/stores/filters-store";
import { cn } from "@/lib/cn";
import { useColors } from "@/theme/use-colors";
import type { PlaceCategory } from "@/types/place";

type IconType = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const CATEGORY_OPTIONS: { value: PlaceCategory; labelKey: string; Icon: LucideIcon }[] = [
  { value: "cafe", labelKey: "filters.localBusinesses", Icon: Store },
  { value: "library", labelKey: "enums.placeCategory.library", Icon: BookOpen },
  { value: "coworking", labelKey: "enums.placeCategory.coworking", Icon: Laptop },
  { value: "community", labelKey: "enums.placeCategory.community", Icon: Users },
];

const ATTRIBUTES: {
  key: "openNow" | "hasOutlets" | "quiet" | "goodForCalls" | "openOnShabbat" | "freeOnly" | "savedOnly";
  Icon: LucideIcon;
}[] = [
  { key: "openNow", Icon: Clock },
  { key: "hasOutlets", Icon: Plug },
  { key: "quiet", Icon: Volume2 },
  { key: "goodForCalls", Icon: Headphones },
  { key: "openOnShabbat", Icon: Sun },
  { key: "freeOnly", Icon: Sparkles },
  { key: "savedOnly", Icon: Heart },
];

const ATTR_SETTER: Record<(typeof ATTRIBUTES)[number]["key"], keyof FilterState> = {
  openNow: "setOpenNow",
  hasOutlets: "setHasOutlets",
  quiet: "setQuiet",
  goodForCalls: "setGoodForCalls",
  openOnShabbat: "setOpenOnShabbat",
  freeOnly: "setFreeOnly",
  savedOnly: "setSavedOnly",
};

function Chip({ label, Icon, active, onPress }: { label: string; Icon: IconType; active: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      className={cn(
        "flex-row items-center gap-1.5 rounded-full border px-3.5 py-2",
        active ? "border-ink bg-ink" : "border-hairline bg-canvas",
      )}
    >
      {/* Active chip is the inverted ink surface, so its contents take the canvas
          color (white on dark in light theme, dark on light in dark theme). */}
      <Icon size={15} color={active ? colors.canvas : colors.muted} strokeWidth={2.25} />
      <Text className={cn("text-[14px] font-medium", active ? "text-canvas" : "text-body")}>
        {label}
      </Text>
    </Pressable>
  );
}

export function FilterSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const colors = useColors();
  const s = useFiltersStore();
  const activeCount = selectActiveFilterCount(s);

  return (
    <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View className="flex-1 bg-canvas" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center justify-between border-b border-hairline-soft px-4 py-3">
          <Pressable onPress={onClose} hitSlop={8} className="h-9 w-9 items-center justify-center">
            <X size={22} color={colors.ink} />
          </Pressable>
          <Text className="text-[18px] font-semibold text-ink">{t("filters.title")}</Text>
          <Pressable onPress={s.reset} hitSlop={8} disabled={activeCount === 0}>
            <Text className={cn("text-[14px] font-medium", activeCount === 0 ? "text-hairline" : "text-ink underline")}>
              {t("filters.clearAll")}
            </Text>
          </Pressable>
        </View>

        <ScrollView className="flex-1 px-4" contentContainerClassName="py-5 gap-6">
          <View className="gap-3">
            <Text className="text-[15px] font-semibold text-ink">{t("filters.categoryHeading")}</Text>
            <View className="flex-row flex-wrap gap-2">
              {CATEGORY_OPTIONS.map(({ value, labelKey, Icon }) => (
                <Chip
                  key={value}
                  label={t(labelKey)}
                  Icon={Icon}
                  active={s.categories.includes(value)}
                  onPress={() => s.toggleCategory(value)}
                />
              ))}
            </View>
          </View>

          <View className="gap-3">
            <Text className="text-[15px] font-semibold text-ink">{t("filters.attributesHeading")}</Text>
            <View className="flex-row flex-wrap gap-2">
              {ATTRIBUTES.map(({ key, Icon }) => (
                <Chip
                  key={key}
                  label={t(`filters.attributes.${key}`)}
                  Icon={Icon}
                  active={s[key] as boolean}
                  onPress={() => (s[ATTR_SETTER[key]] as (v: boolean) => void)(!(s[key] as boolean))}
                />
              ))}
            </View>
          </View>
        </ScrollView>

        <View className="border-t border-hairline-soft px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
          <Pressable
            onPress={onClose}
            className="items-center rounded-full bg-primary py-3.5 active:bg-primary-active"
          >
            <Text className="text-[16px] font-semibold text-on-primary">{t("filters.apply")}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
