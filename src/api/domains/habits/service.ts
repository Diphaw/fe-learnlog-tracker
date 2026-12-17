import { baseApi } from "@/api/configs/url";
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
  UncheckInHabitRequest,
  UncheckInHabitResponse,
  UpdateHabitRequest,
  UpdateHabitResponse,
} from "./types";

class HabitService {
  getHabitList(request?: GetHabitListRequest): Promise<GetHabitListResponse> {
    return baseApi.get<GetHabitListResponse>("/api/v1/habits", {
      params: request?.params,
    });
  }

  getHabitDetail(request: GetHabitDetailRequest): Promise<GetHabitDetailResponse> {
    return baseApi.get<GetHabitDetailResponse>(
      `/api/v1/habits/${request.path?.id}`
    );
  }

  createHabit(request: CreateHabitRequest): Promise<CreateHabitResponse> {
    return baseApi.post<CreateHabitResponse>("/api/v1/habits", request.body);
  }

  updateHabit(request: UpdateHabitRequest): Promise<UpdateHabitResponse> {
    return baseApi.patch<UpdateHabitResponse>(
      `/api/v1/habits/${request.path?.id}`,
      request.body
    );
  }

  deleteHabit(request: DeleteHabitRequest): Promise<DeleteHabitResponse> {
    return baseApi.delete<DeleteHabitResponse>(
      `/api/v1/habits/${request.path?.id}`
    );
  }

  checkInHabit(request: CheckInHabitRequest): Promise<CheckInHabitResponse> {
    return baseApi.post<CheckInHabitResponse>(
      `/api/v1/habits/${request.path?.id}/check-in`,
      request.body ?? {}
    );
  }

  uncheckInHabit(
    request: UncheckInHabitRequest
  ): Promise<UncheckInHabitResponse> {
    return baseApi.delete<UncheckInHabitResponse>(
      `/api/v1/habits/${request.path?.id}/check-in/${request.path?.logDate}`
    );
  }

  getHabitLogs(request: GetHabitLogsRequest): Promise<GetHabitLogsResponse> {
    return baseApi.get<GetHabitLogsResponse>(
      `/api/v1/habits/${request.path?.id}/logs`,
      { params: request.params }
    );
  }
}

export const habitService = new HabitService();
