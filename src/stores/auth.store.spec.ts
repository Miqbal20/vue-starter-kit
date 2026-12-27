import { HttpResponse, http } from "msw/http";
import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it } from "vitest";

import { server } from "@/test/msw-server";

import { useAuthStore } from "./auth.store";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

beforeEach(() => {
  setActivePinia(createPinia());
});

describe("useAuthStore", () => {
  it("starts unauthenticated when no session is persisted", () => {
    const auth = useAuthStore();

    expect(auth.isAuthenticated).toBe(false);
    expect(auth.user).toBeNull();
  });

  it("logs in successfully: stores the token/user in state and localStorage", async () => {
    server.use(
      http.post(`${BASE_URL}/auth/login`, async ({ request }) => {
        const body = await request.json();
        expect(body).toEqual({ email: "admin@example.com", password: "change-me" });
        return HttpResponse.json({
          success: true,
          data: { token: "jwt-abc", user: { id: 1, email: "admin@example.com", name: "Admin" } },
        });
      }),
    );
    const auth = useAuthStore();

    await auth.login({ email: "admin@example.com", password: "change-me" });

    expect(auth.isAuthenticated).toBe(true);
    expect(auth.user).toEqual({ id: 1, email: "admin@example.com", name: "Admin" });
    expect(localStorage.getItem("auth_token")).toBe("jwt-abc");
    expect(JSON.parse(localStorage.getItem("auth_user")!)).toEqual({
      id: 1,
      email: "admin@example.com",
      name: "Admin",
    });
  });

  it("rejects on invalid credentials and stays unauthenticated", async () => {
    server.use(
      http.post(`${BASE_URL}/auth/login`, () =>
        HttpResponse.json(
          { success: false, error: { code: "UNAUTHORIZED", message: "Invalid email or password" } },
          { status: 401 },
        ),
      ),
    );
    const auth = useAuthStore();

    await expect(auth.login({ email: "wrong@example.com", password: "bad" })).rejects.toMatchObject({
      message: "Invalid email or password",
    });

    expect(auth.isAuthenticated).toBe(false);
    expect(auth.user).toBeNull();
    expect(localStorage.getItem("auth_token")).toBeNull();
  });

  it("logout clears both in-memory state and the persisted session", async () => {
    server.use(
      http.post(`${BASE_URL}/auth/login`, () =>
        HttpResponse.json({ success: true, data: { token: "jwt-abc", user: { id: 1, email: "a@b.com", name: "A" } } }),
      ),
    );
    const auth = useAuthStore();
    await auth.login({ email: "a@b.com", password: "x" });

    auth.logout();

    expect(auth.isAuthenticated).toBe(false);
    expect(auth.user).toBeNull();
    expect(localStorage.getItem("auth_token")).toBeNull();
    expect(localStorage.getItem("auth_user")).toBeNull();
  });

  it("discards a corrupted persisted session instead of throwing", () => {
    localStorage.setItem("auth_token", "jwt-abc");
    localStorage.setItem("auth_user", "{not json");

    const auth = useAuthStore();

    expect(auth.isAuthenticated).toBe(false);
    expect(auth.user).toBeNull();
    expect(localStorage.getItem("auth_token")).toBeNull();
    expect(localStorage.getItem("auth_user")).toBeNull();
  });
});
