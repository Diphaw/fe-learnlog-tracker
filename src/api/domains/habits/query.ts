import {
  type UseMutationOptions,
  type UseQueryOptions,
  useMutation,
  useQuery,
} from "@tanstack/react-query";
import { createKey } from "@/api/configs/keys";
import type { ApiError } from "@/api/configs/types";
import { habitService } from "./service";
import type {
  CheckInHabitRequest,
  CheckInHabitResponse,
  CreateHabitRequest,
  CreateHabitResponse,
  DeleteHabitRequest,
  DeleteHabitResponse,
  GetHabitDetailRequest,
  GetHabitDetailResponse,
  GetHabitListRequest,
  GetHabitListResponse,
  GetHabitLogsRequest,
  GetHabitLogsResponse,
  HabitLogsParams,
  UncheckInHabitRequest,
  UncheckInHabitResponse,
  UpdateHabitRequest,
  UpdateHabitResponse,
} from "./types";

export const habitKeys = {
  ...createKey("habits"),
  logs: (id: string, params?: HabitLogsParams) =>
    params
      ? (["habits", "logs", id, params] as const)
      : (["habits", "logs", id] as const),
  allLogs: ["habits", "logs"] as const,
};

export const useGetHabitList = (
  request?: GetHabitListRequest,
  options?: Partial<UseQueryOptions<GetHabitListResponse, ApiError>>
) => {
  return useQuery({
    queryKey: habitKeys.list(request?.params),
    queryFn: () => habitService.getHabitList(request),
    ...options,
  });
};

export const useGetHabitDetail = (
  request: GetHabitDetailRequest,
  options?: Partial<UseQueryOptions<GetHabitDetailResponse, ApiError>>
) => {
  return useQuery({
    queryKey: habitKeys.detail(request.path?.id),
    queryFn: () => habitService.getHabitDetail(request),
    enabled: Boolean(request.path?.id),
    ...options,
  });
};

export const useGetHabitLogs = (
  request: GetHabitLogsRequest,
  options?: Partial<UseQueryOptions<GetHabitLogsResponse, ApiError>>
) => {
  return useQuery({
    queryKey: habitKeys.logs(request.path?.id ?? "", request.params),
    queryFn: () => habitService.getHabitLogs(request),
    enabled: Boolean(request.path?.id),
    ...options,
  });
};

export const useCreateHabit = (
  options?: Partial<
    UseMutationOptions<CreateHabitResponse, ApiError, CreateHabitRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => habitService.createHabit(request),
    ...options,
  });
};

export const useUpdateHabit = (
  options?: Partial<
    UseMutationOptions<UpdateHabitResponse, ApiError, UpdateHabitRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => habitService.updateHabit(request),
    ...options,
  });
};

export const useDeleteHabit = (
  options?: Partial<
    UseMutationOptions<DeleteHabitResponse, ApiError, DeleteHabitRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => habitService.deleteHabit(request),
    ...options,
  });
};

export const useCheckInHabit = (
  options?: Partial<
    UseMutationOptions<CheckInHabitResponse, ApiError, CheckInHabitRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => habitService.checkInHabit(request),
    ...options,
  });
};

export const useUncheckInHabit = (
  options?: Partial<
    UseMutationOptions<UncheckInHabitResponse, ApiError, UncheckInHabitRequest>
  >
) => {
  return useMutation({
    mutationFn: (request) => habitService.uncheckInHabit(request),
    ...options,
  });
};
