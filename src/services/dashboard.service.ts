import { apiClient } from "@/lib/api-client";
import type { ApiSuccess, DashboardSummary } from "@/types/api";

export const DashboardService = {
  async getSummary(): Promise<DashboardSummary> {
    const { data } = await apiClient.get<ApiSuccess<DashboardSummary>>("/dashboard/summary");
    return data.data;
  },
};
