import type {
  DayOfWeek,
  HabitLog,
  HeatmapDay,
  Note,
  StreakStats,
  TargetFrequency,
} from "@/types/models";

export const COMMON_TIMEZONES = [
  { value: "Asia/Jakarta", label: "Asia/Jakarta (WIB, UTC+7)" },
  { value: "Asia/Makassar", label: "Asia/Makassar (WITA, UTC+8)" },
  { value: "Asia/Jayapura", label: "Asia/Jayapura (WIT, UTC+9)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (SGT, UTC+8)" },
  { value: "Asia/Tokyo", label: "Asia/Tokyo (JST, UTC+9)" },
  { value: "Europe/London", label: "Europe/London (GMT/BST)" },
  { value: "Europe/Berlin", label: "Europe/Berlin (CET/CEST)" },
  { value: "America/New_York", label: "America/New_York (EST/EDT)" },
  { value: "America/Los_Angeles", label: "America/Los_Angeles (PST/PDT)" },
  { value: "UTC", label: "UTC (Coordinated Universal Time)" },
] as const;

export const WEEKDAY_SHORT: Record<DayOfWeek, string> = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};

export function formatDateKeyInTimezone(date: Date, timezone = "Asia/Jakarta"): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(date);
  } catch {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
}

export function getTodayKey(timezone = "Asia/Jakarta"): string {
  return formatDateKeyInTimezone(new Date(), timezone);
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
}

export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const d = parseDateKey(dateKey);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDayOfWeekFromKey(dateKey: string): DayOfWeek {
  return parseDateKey(dateKey).getUTCDay() as DayOfWeek;
}

export function formatHumanDate(dateInput: string, options?: Intl.DateTimeFormatOptions): string {
  const date = dateInput.length === 10 ? parseDateKey(dateInput) : new Date(dateInput);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: dateInput.length === 10 ? "UTC" : undefined,
    ...options,
  }).format(date);
}

export function formatRelativeTime(isoDate: string, referenceDateKey: string): string {
  const noteDateKey = isoDate.slice(0, 10);
  const noteMs = parseDateKey(noteDateKey).getTime();
  const refMs = parseDateKey(referenceDateKey).getTime();
  const diffDays = Math.round((refMs - noteMs) / 86400000);

  if (diffDays <= 0) return "today";
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatHumanDate(isoDate, { month: "short", day: "numeric" });
}

export function formatFrequency(frequency: TargetFrequency): string {
  if (frequency.type === "DAILY") return "Every day";
  if (frequency.days.length === 7) return "Every day";
  if (
    frequency.days.length === 5 &&
    [1, 2, 3, 4, 5].every((day) => frequency.days.includes(day as DayOfWeek))
  ) {
    return "Weekdays (Mon–Fri)";
  }
  return frequency.days
    .slice()
    .sort((a, b) => a - b)
    .map((d) => WEEKDAY_SHORT[d])
    .join(", ");
}

export function isHabitScheduledForDate(
  frequency: TargetFrequency,
  dateKey: string
): boolean {
  if (frequency.type === "DAILY") return true;
  const dow = getDayOfWeekFromKey(dateKey);
  return frequency.days.includes(dow);
}

export function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function computeStreakStats(
  activeDateKeys: Set<string>,
  todayKey: string,
  totalMinutes = 0
): StreakStats {
  const sorted = Array.from(activeDateKeys).sort();
  if (sorted.length === 0) {
    return { currentStreak: 0, longestStreak: 0, totalActiveDays: 0, totalMinutes };
  }

  let longestStreak = 1;
  let running = 1;

  for (let i = 1; i < sorted.length; i += 1) {
    const expectedNext = shiftDateKey(sorted[i - 1], 1);
    if (sorted[i] === expectedNext) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 1;
    }
  }

  const yesterdayKey = shiftDateKey(todayKey, -1);
  let currentStreak = 0;
  let cursor = activeDateKeys.has(todayKey)
    ? todayKey
    : activeDateKeys.has(yesterdayKey)
      ? yesterdayKey
      : null;

  while (cursor && activeDateKeys.has(cursor)) {
    currentStreak += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  return {
    currentStreak,
    longestStreak,
    totalActiveDays: activeDateKeys.size,
    totalMinutes,
  };
}

export function buildHeatmapDays(
  habitLogs: HabitLog[],
  notes: Note[],
  todayKey: string,
  timezone = "Asia/Jakarta",
  daysCount = 365
): HeatmapDay[] {
  const map = new Map<string, { habitCount: number; noteCount: number; minutes: number }>();

  for (const log of habitLogs) {
    const entry = map.get(log.log_date) ?? { habitCount: 0, noteCount: 0, minutes: 0 };
    entry.habitCount += 1;
    entry.minutes += log.duration_minutes ?? 0;
    map.set(log.log_date, entry);
  }

  for (const note of notes) {
    const key = formatDateKeyInTimezone(new Date(note.created_at), timezone);
    const entry = map.get(key) ?? { habitCount: 0, noteCount: 0, minutes: 0 };
    entry.noteCount += 1;
    map.set(key, entry);
  }

  const startKey = shiftDateKey(todayKey, -(daysCount - 1));
  const result: HeatmapDay[] = [];

  for (let i = 0; i < daysCount; i += 1) {
    const date = shiftDateKey(startKey, i);
    const entry = map.get(date) ?? { habitCount: 0, noteCount: 0, minutes: 0 };
    const count = entry.habitCount + entry.noteCount;
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;

    result.push({
      date,
      count,
      habitCount: entry.habitCount,
      noteCount: entry.noteCount,
      minutes: entry.minutes,
      level,
    });
  }

  return result;
}
