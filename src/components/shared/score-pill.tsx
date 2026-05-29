import { Text, View } from "react-native";

import { LaptopitoStar } from "@/components/shared/laptopito-star";
import { laptopitoScoreBreakdown, type MarketStats } from "@/lib/place-scores";
import { cn } from "@/lib/cn";
import type { Place } from "@/types/place";
import type { ReviewAggregate } from "@/types/review";

interface ScorePillProps {
  place: Place;
  aggregate?: ReviewAggregate;
  stats?: MarketStats;
  size?: "sm" | "md";
}

// The Laptopito composite rating tile (0–10). Star glyph + one-decimal value,
// or "—" when no axis has crossed the per-axis review threshold. The web app
// reveals a formula breakdown on hover; on mobile the breakdown lives in the
// place detail screen, so this is a read-only tile.
export function ScorePill({ place, aggregate, stats, size = "sm" }: ScorePillProps) {
  const breakdown = laptopitoScoreBreakdown(place, aggregate, stats);
  const value10 = breakdown.value === null ? null : breakdown.value * 2;
  const starSize = size === "md" ? 16 : 13;

  return (
    <View className="flex-row items-center gap-1 rounded-sm border border-hairline px-2.5 py-1.5">
      <LaptopitoStar size={starSize} />
      <Text
        className={cn(
          "font-bold",
          size === "md" ? "text-[16px]" : "text-[14px]",
          value10 === null ? "text-muted-soft" : "text-ink",
        )}
      >
        {value10 === null ? "—" : value10.toFixed(1)}
      </Text>
    </View>
  );
}
