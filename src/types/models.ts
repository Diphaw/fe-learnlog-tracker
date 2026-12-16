export type NoteStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sun ... 6 = Sat

export type TargetFrequency =
  | { type: "DAILY" }
  | { type: "WEEKLY_DAYS"; days: DayOfWeek[] };

export type ThemePreference = "light" | "dark" | "system";

export interface User {
  id: string;
  email: string;
  full_name: string;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface Tag {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  color: string;
}

export interface Note {
  id: string;
  user_id: string;
  title: string;
  content: string;
  summary: string | null;
  source_url: string | null;
  is_pinned: boolean;
  status: NoteStatus;
  tag_ids: string[];
  created_at: string;
  updated_at: string;
}

export interface NoteTag {
  note_id: string;
  tag_id: string;
}

export interface Habit {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  target_frequency: TargetFrequency;
  color: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface HabitLog {
  id: string;
  habit_id: string;
  user_id: string;
  log_date: string; // YYYY-MM-DD in user's local timezone
  duration_minutes: number | null;
  notes: string | null;
  created_at: string;
}

export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  count: number;
  habitCount: number;
  noteCount: number;
  minutes: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  totalMinutes: number;
}
