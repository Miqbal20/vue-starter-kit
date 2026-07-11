import { defineStore } from "pinia";
import { computed, ref } from "vue";

import { AuthService, type LoginPayload } from "@/services/auth.service";
import type { User } from "@/types/api";

export const useAuthStore = defineStore("auth", () => {
  const token = ref<string | null>(localStorage.getItem("auth_token"));
  const user = ref<User | null>(JSON.parse(localStorage.getItem("auth_user") ?? "null"));

  const isAuthenticated = computed(() => Boolean(token.value));

  async function login(payload: LoginPayload) {
    const result = await AuthService.login(payload);
    token.value = result.token;
    user.value = result.user;
    localStorage.setItem("auth_token", result.token);
    localStorage.setItem("auth_user", JSON.stringify(result.user));
  }

  function logout() {
    token.value = null;
    user.value = null;
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
  }

  return { token, user, isAuthenticated, login, logout };
});
