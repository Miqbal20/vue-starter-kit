import { apiClient } from "@/lib/api-client";
import type { ApiSuccess, CreateRoleInput, Role, RoleWithPermissions, UpdateRoleInput } from "@/types/api";

export const RoleService = {
  async list(): Promise<Role[]> {
    const { data } = await apiClient.get<ApiSuccess<Role[]>>("/roles");
    return data.data;
  },

  async getById(id: number): Promise<RoleWithPermissions> {
    const { data } = await apiClient.get<ApiSuccess<RoleWithPermissions>>(`/roles/${id}`);
    return data.data;
  },

  async create(payload: CreateRoleInput): Promise<Role> {
    const { data } = await apiClient.post<ApiSuccess<Role>>("/roles", payload);
    return data.data;
  },

  async update(id: number, payload: UpdateRoleInput): Promise<Role> {
    const { data } = await apiClient.put<ApiSuccess<Role>>(`/roles/${id}`, payload);
    return data.data;
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(`/roles/${id}`);
  },

  async assignPermission(roleId: number, permissionId: number): Promise<void> {
    await apiClient.put(`/roles/${roleId}/permissions/${permissionId}`);
  },

  async revokePermission(roleId: number, permissionId: number): Promise<void> {
    await apiClient.delete(`/roles/${roleId}/permissions/${permissionId}`);
  },

  async assignToUser(roleId: number, userId: number): Promise<void> {
    await apiClient.put(`/roles/${roleId}/users/${userId}`);
  },

  async revokeFromUser(roleId: number, userId: number): Promise<void> {
    await apiClient.delete(`/roles/${roleId}/users/${userId}`);
  },
};
