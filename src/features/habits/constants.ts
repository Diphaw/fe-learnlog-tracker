import type { DayOfWeek } from "@/types/models";
import type { HabitFilterTab, HabitFrequencyOption } from "./types";

export const HABIT_FILTER_TABS: readonly HabitFilterTab[] = [
  { id: "ACTIVE", label: "Active" },
  { id: "ALL", label: "All" },
  { id: "PAUSED", label: "Paused" },
];

export const HABIT_FREQUENCY_OPTIONS: readonly HabitFrequencyOption[] = [
  { id: "DAILY", label: "Daily (Every day)" },
  { id: "WEEKLY_DAYS", label: "Specific weekdays" },
];

export const HABIT_WEEKDAYS_ORDER: readonly DayOfWeek[] = [1, 2, 3, 4, 5, 6, 0];
export const DEFAULT_WEEKLY_DAYS: DayOfWeek[] = [1, 3, 5];

export const CHECKIN_DURATION_PRESETS = [15, 30, 60] as const;
export const DEFAULT_CHECKIN_DURATION = "30";

export const CALENDAR_WEEK_HEADER = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
] as const;

export const LAST_DAYS_STRIP_COUNT = 7;
export const MAX_CALENDAR_DOTS = 4;
export const DEFAULT_HABIT_FALLBACK_COLOR = "#059669";
