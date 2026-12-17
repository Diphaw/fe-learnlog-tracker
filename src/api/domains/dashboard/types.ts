import type { ApiResult, ParamsOnlyRequest } from "@/api/configs/types";
import type { HabitSummaryDto } from "@/api/domains/habits/types";
import type { NoteDto } from "@/api/domains/notes/types";

// ===============================================
// Type Request and Response Container
// ===============================================

export type GetDashboardOverviewResponse = ApiResult<DashboardOverviewDto>;

export type GetDashboardHeatmapRequest = ParamsOnlyRequest<HeatmapQueryParams>;
export type GetDashboardHeatmapResponse = ApiResult<DashboardHeatmapDto>;

// ===============================================
// Type Definition Here
// ===============================================

export type HeatmapQueryParams = {
  days?: number;
};

export type DashboardStatsDto = {
  currentStreak: number;
  longestStreak: number;
  totalNotes: number;
  activeHabitsCount: number;
  completedTodayCount: number;
  totalMinutesThisWeek: number;
};

export type DashboardOverviewDto = {
  todayDate: string;
  timezone: string;
  stats: DashboardStatsDto;
  todayHabits: HabitSummaryDto[];
  pinnedNotes: NoteDto[];
  recentNotes: NoteDto[];
};

export type BackendHeatmapDayDto = {
  date: string;
  count: number;
  habitLogsCount: number;
  notesCount: number;
  level: 0 | 1 | 2 | 3 | 4;
};

export type DashboardHeatmapDto = {
  timezone: string;
  startDate: string;
  endDate: string;
  totalActivities: number;
  currentStreak: number;
  longestStreak: number;
  days: BackendHeatmapDayDto[];
};
