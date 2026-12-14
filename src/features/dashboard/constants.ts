import type { HeatmapLevel } from "./types";

export const HEATMAP_LEVELS: readonly HeatmapLevel[] = [0, 1, 2, 3, 4];

export const HEATMAP_LEVEL_COLORS: Record<HeatmapLevel, string> = {
  0: "var(--heatmap-0)",
  1: "var(--heatmap-1)",
  2: "var(--heatmap-2)",
  3: "var(--heatmap-3)",
  4: "var(--heatmap-4)",
};

export const HEATMAP_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const HEATMAP_WEEKDAY_LABELS = [
  { label: "Sun", visible: false },
  { label: "Mon", visible: true },
  { label: "Tue", visible: false },
  { label: "Wed", visible: true },
  { label: "Thu", visible: false },
  { label: "Fri", visible: true },
  { label: "Sat", visible: false },
] as const;

export const HEATMAP_CELL_STEP_PX = 14;
export const HEATMAP_MIN_MONTH_GAP_COLS = 3;

export const RECENT_NOTES_LIMIT = 5;
export const MAX_NOTE_CARD_TAGS = 3;

export const DASHBOARD_HEADER_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
};
