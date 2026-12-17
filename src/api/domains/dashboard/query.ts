import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { createKey } from "@/api/configs/keys";
import type { ApiError } from "@/api/configs/types";
import { dashboardService } from "./service";
import type {
  GetDashboardHeatmapRequest,
  GetDashboardHeatmapResponse,
  GetDashboardOverviewResponse,
} from "./types";

export const dashboardKeys = {
  ...createKey("dashboard"),
  overview: ["dashboard", "overview"] as const,
  heatmap: (days?: number) =>
    days !== undefined
      ? (["dashboard", "heatmap", days] as const)
      : (["dashboard", "heatmap"] as const),
};

export const useGetDashboardOverview = (
  options?: Partial<UseQueryOptions<GetDashboardOverviewResponse, ApiError>>
) => {
  return useQuery({
    queryKey: dashboardKeys.overview,
    queryFn: () => dashboardService.getOverview(),
    ...options,
  });
};

export const useGetDashboardHeatmap = (
  request?: GetDashboardHeatmapRequest,
  options?: Partial<UseQueryOptions<GetDashboardHeatmapResponse, ApiError>>
) => {
  return useQuery({
    queryKey: dashboardKeys.heatmap(request?.params?.days),
    queryFn: () => dashboardService.getHeatmap(request),
    ...options,
  });
};
