import { apiClient } from "@/lib/api-client";
import type { ApiSuccess, CreateItemInput, Item, PaginatedResponse, UpdateItemInput } from "@/types/api";

export interface ListItemsParams {
  page?: number;
  pageSize?: number;
}

export const ItemService = {
  async list(params: ListItemsParams = {}): Promise<PaginatedResponse<Item>> {
    const { data } = await apiClient.get<PaginatedResponse<Item>>("/items", { params });
    return data;
  },

  async getById(id: number): Promise<Item> {
    const { data } = await apiClient.get<ApiSuccess<Item>>(`/items/${id}`);
    return data.data;
  },

  async create(payload: CreateItemInput): Promise<Item> {
    const { data } = await apiClient.post<ApiSuccess<Item>>("/items", payload);
    return data.data;
  },

  async update(id: number, payload: UpdateItemInput): Promise<Item> {
    const { data } = await apiClient.put<ApiSuccess<Item>>(`/items/${id}`, payload);
    return data.data;
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(`/items/${id}`);
  },
};
