import type {
  ApiBaseResponse,
  ApiResult,
  BodyOnlyRequest,
  ParamsOnlyRequest,
  PathBodyRequest,
  PathOnlyRequest,
  PathParamsRequest,
} from "@/api/configs/types";

// ===============================================
// Type Request and Response Container
// ===============================================

export type GetHabitListRequest = ParamsOnlyRequest<HabitListParams>;
export type GetHabitListResponse = ApiResult<HabitSummaryDto[]>;

export type GetHabitDetailRequest = PathOnlyRequest<{ id: string }>;
export type GetHabitDetailResponse = ApiResult<HabitDetailDto>;

export type CreateHabitRequest = BodyOnlyRequest<CreateHabitBody>;
export type CreateHabitResponse = ApiResult<HabitDto>;

export type UpdateHabitRequest = PathBodyRequest<{ id: string }, UpdateHabitBody>;
export type UpdateHabitResponse = ApiResult<HabitDto>;

export type DeleteHabitRequest = PathOnlyRequest<{ id: string }>;
export type DeleteHabitResponse = ApiBaseResponse;

export type CheckInHabitRequest = PathBodyRequest<
  { id: string },
  CheckInHabitBody
>;
export type CheckInHabitResponse = ApiResult<HabitLogDto>;

export type UncheckInHabitRequest = PathOnlyRequest<{
  id: string;
  logDate: string;
}>;
export type UncheckInHabitResponse = ApiBaseResponse;

export type GetHabitLogsRequest = PathParamsRequest<
  { id: string },
  HabitLogsParams
>;
export type GetHabitLogsResponse = ApiResult<HabitLogDto[]>;

// ===============================================
// Type Definition Here
// ===============================================

export type HabitFrequencyDto =
  | { type: "DAILY" }
  | { type: "WEEKLY"; daysOfWeek: number[] };

export type HabitListParams = {
  isActive?: boolean;
};

export type CreateHabitBody = {
  name: string;
  description?: string | null;
  targetFrequency?: HabitFrequencyDto;
  color?: string;
  isActive?: boolean;
};

export type UpdateHabitBody = {
  name?: string;
  description?: string | null;
  targetFrequency?: HabitFrequencyDto;
  color?: string;
  isActive?: boolean;
};

export type CheckInHabitBody = {
  logDate?: string;
  durationMinutes?: number | null;
  notes?: string | null;
};

export type HabitLogsParams = {
  from?: string;
  to?: string;
};

export type HabitLogDto = {
  id: string;
  habitId: string;
  logDate: string;
  durationMinutes: number | null;
  notes: string | null;
  createdAt: string;
};

export type HabitDto = {
  id: string;
  name: string;
  description: string | null;
  targetFrequency: HabitFrequencyDto;
  color: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type HabitSummaryDto = HabitDto & {
  completedToday: boolean;
  todayLog: HabitLogDto | null;
  currentStreak: number;
  longestStreak: number;
  totalLogs: number;
};

export type HabitDetailDto = HabitSummaryDto & {
  totalMinutes: number;
  recentLogs: HabitLogDto[];
};
