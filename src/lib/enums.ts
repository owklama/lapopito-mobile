import { t } from "@/i18n";
import type {
  DataConfidence,
  NoiseLevel,
  OutletsLevel,
  PlaceCategory,
  TriState,
} from "@/types/place";

// Hebrew label lookups. The web app resolves these through react-i18next
// `enums.*` keys; here they route through the flat `t()` helper so wording
// stays sourced from src/i18n/he.ts.

export const placeCategoryLabelHe = (c: PlaceCategory): string => t(`enums.placeCategory.${c}`);
export const dataConfidenceLabelHe = (c: DataConfidence): string => t(`enums.dataConfidence.${c}`);
export const triStateLabelHe = (v: TriState): string => t(`enums.tristate.${v}`);
export const outletsLabelHe = (v: OutletsLevel): string => t(`enums.outlets.${v}`);
export const noiseLabelHe = (v: NoiseLevel): string => t(`enums.noise.${v}`);
