import { Clock } from "lucide-react-native";
import { Text, View } from "react-native";

import { t } from "@/i18n";
import {
  computeStatus,
  parseOpeningHours,
  type Status,
  type StatusTone,
} from "@/lib/opening-hours";
import type { Palette } from "@/theme/colors";
import { useColors } from "@/theme/use-colors";

// Tone → themed color for the open/closed/soon icon + label.
function toneColor(tone: StatusTone, colors: Palette): string {
  switch (tone) {
    case "open":
      return colors.statusOpen;
    case "closed":
      return colors.statusClosed;
    case "soon":
      return colors.statusSoon;
    default:
      return colors.statusUnknown;
  }
}

function statusText(status: Status): string {
  switch (status.kind) {
    case "openNow":
      return status.detail?.kind === "until"
        ? `${t("openingHours.openNow")} · ${t("openingHours.until", { time: status.detail.time })}`
        : status.detail?.kind === "note"
          ? `${t("openingHours.openNow")} · ${status.detail.note}`
          : t("openingHours.openNow");
    case "closingSoon":
      return status.detail?.kind === "closesAt"
        ? t("openingHours.closesAt", { time: status.detail.time })
        : t("openingHours.closingSoon");
    case "openingSoon":
      return status.detail?.kind === "opensAt"
        ? t("openingHours.opensAt", { time: status.detail.time })
        : t("openingHours.openingSoon");
    case "closedNow":
      return status.detail?.kind === "opensAt"
        ? `${t("openingHours.closedNow")} · ${t("openingHours.opensAt", { time: status.detail.time })}`
        : t("openingHours.closedNow");
    case "closedToday":
      return t("openingHours.closedToday");
    default:
      return t("openingHours.unknown");
  }
}

// Inline open/closed status derived from the venue's Hebrew opening-hours
// string. `now` is read at render — the catalog is Tel Aviv-only, so the
// device clock is interpreted as the venue's local clock (see opening-hours.ts).
export function OpeningStatusInline({ value }: { value: string | undefined }) {
  const colors = useColors();
  if (!value) return null;
  const status = computeStatus(parseOpeningHours(value), new Date());
  if (status.kind === "unknown") return null;
  const color = toneColor(status.tone, colors);

  return (
    <View className="mt-1.5 flex-row items-center gap-1">
      <Clock size={12} color={color} strokeWidth={2.25} />
      <Text className="text-[13px] font-semibold" style={{ color }}>
        {statusText(status)}
      </Text>
    </View>
  );
}
