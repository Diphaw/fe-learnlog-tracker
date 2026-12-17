import { baseApi } from "@/api/configs/url";
import type {
  GetDashboardHeatmapRequest,
  GetDashboardHeatmapResponse,
  GetDashboardOverviewResponse,
} from "./types";

class DashboardService {
  getOverview(): Promise<GetDashboardOverviewResponse> {
    return baseApi.get<GetDashboardOverviewResponse>("/api/v1/dashboard/overview");
  }

  getHeatmap(
    request?: GetDashboardHeatmapRequest
  ): Promise<GetDashboardHeatmapResponse> {
    return baseApi.get<GetDashboardHeatmapResponse>("/api/v1/dashboard/heatmap", {
      params: request?.params,
    });
  }
}

export const dashboardService = new DashboardService();
