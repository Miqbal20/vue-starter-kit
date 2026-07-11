import { apiClient } from "@/lib/api-client";
import type { ApiSuccess, LoginResult } from "@/types/api";

export interface LoginPayload {
  email: string;
  password: string;
}

export const AuthService = {
  async login(payload: LoginPayload): Promise<LoginResult> {
    const { data } = await apiClient.post<ApiSuccess<LoginResult>>("/auth/login", payload);
    return data.data;
  },
};
