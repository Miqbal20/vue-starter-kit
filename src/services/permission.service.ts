import { apiClient } from "@/lib/api-client";
import type { ApiSuccess, CreatePermissionInput, Permission } from "@/types/api";

export const PermissionService = {
  async list(): Promise<Permission[]> {
    const { data } = await apiClient.get<ApiSuccess<Permission[]>>("/permissions");
    return data.data;
  },

  async create(payload: CreatePermissionInput): Promise<Permission> {
    const { data } = await apiClient.post<ApiSuccess<Permission>>("/permissions", payload);
    return data.data;
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(`/permissions/${id}`);
  },
};
