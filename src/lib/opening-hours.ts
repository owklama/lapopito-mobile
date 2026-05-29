const DAY_INDEX: Record<string, number> = {
  "א'": 0,
  "יום ראשון": 0,
  "ב'": 1,
  "יום שני": 1,
  "ג'": 2,
  "יום שלישי": 2,
  "ד'": 3,
  "יום רביעי": 3,
  "ה'": 4,
  "יום חמישי": 4,
  "ו'": 5,
  "יום שישי": 5,
  "ש'": 6,
  שבת: 6,
  "יום שבת": 6,
};

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export type Segment =
  | {
      kind: "range";
      daysLabel: string;
      dayIndices: number[];
      openMin: number;
      closeMin: number;
    }
  | {
      kind: "alwaysOpen";
      daysLabel: string;
      dayIndices: number[];
      note?: string;
    }
  | { kind: "closed"; daysLabel: string; dayIndices: number[] }
  | { kind: "raw"; text: string };

export type StatusTone = "open" | "closed" | "soon" | "unknown";

// Discriminated by `kind` so consumers can localize the label without
// re-parsing strings. `detail` is a structured cue (an opens-at or closes-at
// time, or an "always open" note) — also rendered by the consumer.
export type StatusKind =
  | "openNow"
  | "closingSoon"
  | "openingSoon"
  | "closedNow"
  | "closedToday"
  | "unknown";

export type StatusDetail =
  | { kind: "until"; time: string }
  | { kind: "closesAt"; time: string }
  | { kind: "opensAt"; time: string }
  | { kind: "note"; note: string };

export interface Status {
  tone: StatusTone;
  kind: StatusKind;
  detail?: StatusDetail;
}

const SOON_WINDOW_MIN = 60;

function expandDays(label: string): number[] {
  const trimmed = label.trim().replace(/\s+/g, " ").replace(/:$/, "");
  if (/[-–]/.test(trimmed)) {
    const [a, b] = trimmed.split(/[-–]/).map((s) => s.trim());
    const ai = DAY_INDEX[a];
    const bi = DAY_INDEX[b];
    if (ai === undefined || bi === undefined) return [];
    const out: number[] = [];
    for (let i = ai; ; i = (i + 1) % 7) {
      out.push(i);
      if (i === bi) break;
    }
    return out;
  }
  const idx = DAY_INDEX[trimmed];
  return idx === undefined ? [] : [idx];
}

function toMin(h: string, m: string) {
  return parseInt(h, 10) * 60 + parseInt(m, 10);
}

export function formatTime(min: number) {
  const h = Math.floor(min / 60)
    .toString()
    .padStart(2, "0");
  const m = (min % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

function parseSegment(raw: string): Segment {
  const text = raw.trim();

  const rangeMatch = text.match(/^(.+?)\s+(\d{1,2}):(\d{2})[-–](\d{1,2}):(\d{2})\s*$/);
  if (rangeMatch) {
    const [, daysLabel, oh, om, ch, cm] = rangeMatch;
    return {
      kind: "range",
      daysLabel,
      dayIndices: expandDays(daysLabel),
      openMin: toMin(oh, om),
      closeMin: toMin(ch, cm),
    };
  }

  const closedMatch = text.match(/^(.+?)\s+סגור\s*$/);
  if (closedMatch) {
    const daysLabel = closedMatch[1];
    return { kind: "closed", daysLabel, dayIndices: expandDays(daysLabel) };
  }

  const alwaysMatch = text.match(/^(?:(.+?)\s+)?(?:פתוח\s+)?(?:24\/7|24\s+שעות)(?:\s*,?\s*(.*))?$/);
  if (alwaysMatch) {
    const [, daysLabel, note] = alwaysMatch;
    const dayIndices = daysLabel ? expandDays(daysLabel) : ALL_DAYS;
    return {
      kind: "alwaysOpen",
      daysLabel: daysLabel || "כל השבוע",
      dayIndices: dayIndices.length > 0 ? dayIndices : ALL_DAYS,
      note,
    };
  }

  return { kind: "raw", text };
}

const ALL_DAYS_FILLER = [
  /^כל\s+ימות\s+השבוע$/,
  /^כל\s+ימי\s+השבוע$/,
  /^כל\s+השבוע$/,
  /^כל\s+יום(?:\s+בשבוע)?$/,
];

export function parseOpeningHours(input: string): Segment[] {
  return input
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean)
    .filter((p) => !ALL_DAYS_FILLER.some((re) => re.test(p)))
    .map(parseSegment);
}

export function isOpenNow(input: string | undefined, now: Date): boolean {
  if (!input) return false;
  const status = computeStatus(parseOpeningHours(input), now);
  return status.kind === "openNow" || status.kind === "closingSoon";
}

// `now` is read via the browser's local timezone (`getDay` / `getHours` /
// `getMinutes`). For laptopito.co.il visitors that's effectively Asia/Jerusalem;
// the catalog is Tel Aviv-Yafo only, so opening windows are interpreted in
// the *venue's* local clock. A user travelling outside Israel will see "open
// now" according to their device clock — generally what they want when they
// land in TLV the next day, and a known compromise versus the cost of bundling
// a TZ-aware date library at POC scope.
export function computeStatus(segments: Segment[], now: Date): Status {
  const day = now.getDay();
  const currentMin = now.getHours() * 60 + now.getMinutes();

  for (const seg of segments) {
    if (seg.kind === "raw") continue;
    if (!seg.dayIndices.includes(day)) continue;

    if (seg.kind === "alwaysOpen") {
      return {
        tone: "open",
        kind: "openNow",
        detail: seg.note ? { kind: "note", note: seg.note } : undefined,
      };
    }
    if (seg.kind === "closed") {
      return { tone: "closed", kind: "closedToday" };
    }
    const closesNextDay = seg.closeMin <= seg.openMin;
    const isOpen = closesNextDay
      ? currentMin >= seg.openMin || currentMin < seg.closeMin
      : currentMin >= seg.openMin && currentMin < seg.closeMin;
    if (isOpen) {
      const minsLeft = closesNextDay
        ? currentMin >= seg.openMin
          ? 24 * 60 - currentMin + seg.closeMin
          : seg.closeMin - currentMin
        : seg.closeMin - currentMin;
      if (minsLeft <= SOON_WINDOW_MIN) {
        return {
          tone: "soon",
          kind: "closingSoon",
          detail: { kind: "closesAt", time: formatTime(seg.closeMin) },
        };
      }
      return {
        tone: "open",
        kind: "openNow",
        detail: { kind: "until", time: formatTime(seg.closeMin) },
      };
    }
    // For non-overnight ranges, "before open" is anything earlier than
    // openMin. For overnight ranges (22:00–02:00), it's the daytime gap
    // between closeMin and openMin — a bar at 21:30 should also show
    // "opens soon" when it opens at 22:00.
    const beforeOpen = closesNextDay
      ? currentMin >= seg.closeMin && currentMin < seg.openMin
      : currentMin < seg.openMin;
    if (beforeOpen) {
      const minsUntil = seg.openMin - currentMin;
      if (minsUntil <= SOON_WINDOW_MIN) {
        return {
          tone: "soon",
          kind: "openingSoon",
          detail: { kind: "opensAt", time: formatTime(seg.openMin) },
        };
      }
      return {
        tone: "closed",
        kind: "closedNow",
        detail: { kind: "opensAt", time: formatTime(seg.openMin) },
      };
    }
    return { tone: "closed", kind: "closedNow" };
  }

  return { tone: "unknown", kind: "unknown" };
}
