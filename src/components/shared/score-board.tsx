import { Laptop, PenLine, Plug, VolumeX, Wifi } from "lucide-react-native";
import type { ComponentType } from "react";
import { Pressable, Text, View } from "react-native";

import { t } from "@/i18n";
import { scoreTone10 } from "@/lib/score-tone";
import { cn } from "@/lib/cn";
import { useColors } from "@/theme/use-colors";
import type { ReviewAggregate, ReviewAxis } from "@/types/review";

interface ScoreBoardProps {
  aggregate?: ReviewAggregate;
  loading?: boolean;
  /** When provided, the empty-state banner exposes a CTA that opens the review
   *  form. Omitted on read-only surfaces. */
  onWriteReview?: () => void;
}

type IconType = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const AXES: ReadonlyArray<{ key: ReviewAxis; Icon: IconType }> = [
  { key: "laptop", Icon: Laptop },
  { key: "wifi", Icon: Wifi },
  { key: "outlets", Icon: Plug },
  { key: "quiet", Icon: VolumeX },
];

// Four community-axis averages on a 0–10 scale (laptop/wifi/outlets/quiet).
// Mirrors the axes shown in the review form. Empty when the place has no
// reviews — a "be first" banner instead of dead "—" cells.
export function ScoreBoard({ aggregate, loading = false, onWriteReview }: ScoreBoardProps) {
  const hasReviews = (aggregate?.count ?? 0) > 0;

  if (!loading && !hasReviews) {
    return <EmptyBanner onWriteReview={onWriteReview} />;
  }

  return (
    <View className="flex-row items-stretch">
      {AXES.map(({ key, Icon }, i) => (
        <ScoreCell
          key={key}
          label={t(`scoreBoard.shortLabels.${key}`)}
          Icon={Icon}
          value={aggregate?.averages[key] ?? null}
          divider={i < AXES.length - 1}
        />
      ))}
    </View>
  );
}

function ScoreCell({
  label,
  Icon,
  value,
  divider,
}: {
  label: string;
  Icon: IconType;
  value: number | null;
  divider: boolean;
}) {
  const colors = useColors();
  return (
    <View
      className={cn(
        "flex-1 items-center justify-center gap-0.5 px-1.5 py-0.5",
        divider && "border-e border-hairline-soft",
      )}
    >
      <Text
        className="text-[19px] font-bold"
        style={{ color: value === null ? colors.mutedSoft : scoreTone10(value, colors) }}
      >
        {value === null ? "—" : value.toFixed(1)}
      </Text>
      <View className="flex-row items-center gap-1">
        <Icon size={12} color={colors.muted} strokeWidth={2.5} />
        <Text className="text-[13px] font-semibold text-muted">{label}</Text>
      </View>
    </View>
  );
}

function EmptyBanner({ onWriteReview }: { onWriteReview?: () => void }) {
  const colors = useColors();
  return (
    <View
      className={cn(
        "flex-row items-center gap-3 py-1",
        onWriteReview ? "justify-between px-1" : "justify-center",
      )}
    >
      <View className={onWriteReview ? "min-w-0 flex-1" : ""}>
        <Text className="text-[13px] font-semibold text-ink">{t("scoreBoard.emptyTitle")}</Text>
        <Text className="mt-0.5 text-[13px] text-muted">{t("scoreBoard.emptySubtitle")}</Text>
      </View>
      {onWriteReview && (
        <Pressable
          onPress={onWriteReview}
          className="flex-row items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 active:bg-primary-active"
        >
          <PenLine size={14} color={colors.onPrimary} strokeWidth={2.4} />
          <Text className="text-[14px] font-semibold text-on-primary">
            {t("scoreBoard.writeFirst")}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
