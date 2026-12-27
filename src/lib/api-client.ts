import axios, { AxiosError } from "axios";

import type { ApiErrorBody } from "@/types/api";

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    const body = error.response?.data;
    if (body && "error" in body) {
      return Promise.reject(
        new ApiError(body.error.code, body.error.message, error.response!.status, body.error.details),
      );
    }

    return Promise.reject(new ApiError("NETWORK_ERROR", error.message, error.response?.status ?? 0));
  },
);
