import { HttpResponse, http } from "msw/http";
import { afterEach, describe, expect, it, vi } from "vitest";

import { server } from "@/test/msw-server";

import { ApiError, apiClient } from "./api-client";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

describe("apiClient request interceptor", () => {
  it("attaches the bearer token from localStorage when one is present", async () => {
    localStorage.setItem("auth_token", "test-token-123");
    let capturedAuth: string | null = null;
    server.use(
      http.get(`${BASE_URL}/probe`, ({ request }) => {
        capturedAuth = request.headers.get("Authorization");
        return HttpResponse.json({ success: true, data: {} });
      }),
    );

    await apiClient.get("/probe");

    expect(capturedAuth).toBe("Bearer test-token-123");
  });

  it("omits the Authorization header when no token is stored", async () => {
    let capturedAuth: string | null = "unset";
    server.use(
      http.get(`${BASE_URL}/probe`, ({ request }) => {
        capturedAuth = request.headers.get("Authorization");
        return HttpResponse.json({ success: true, data: {} });
      }),
    );

    await apiClient.get("/probe");

    expect(capturedAuth).toBeNull();
  });
});

describe("apiClient response interceptor", () => {
  it("maps a backend error envelope into an ApiError carrying code/message/status/details", async () => {
    server.use(
      http.get(`${BASE_URL}/boom`, () =>
        HttpResponse.json(
          { success: false, error: { code: "NOT_FOUND", message: "Resource not found", details: { id: 1 } } },
          { status: 404 },
        ),
      ),
    );

    await expect(apiClient.get("/boom")).rejects.toMatchObject({
      code: "NOT_FOUND",
      message: "Resource not found",
      status: 404,
      details: { id: 1 },
    });
  });

  it("clears the stored session on a 401 response", async () => {
    localStorage.setItem("auth_token", "stale-token");
    localStorage.setItem("auth_user", JSON.stringify({ id: 1, email: "a@b.com", name: "A" }));
    server.use(
      http.get(`${BASE_URL}/secure`, () =>
        HttpResponse.json(
          { success: false, error: { code: "UNAUTHORIZED", message: "Invalid or expired token" } },
          { status: 401 },
        ),
      ),
    );

    await expect(apiClient.get("/secure")).rejects.toBeInstanceOf(ApiError);

    expect(localStorage.getItem("auth_token")).toBeNull();
    expect(localStorage.getItem("auth_user")).toBeNull();
  });

  describe("redirect-to-login on 401", () => {
    afterEach(() => vi.unstubAllGlobals());

    it("redirects to /login when the 401 happens on a different page", async () => {
      // Axios's same-origin check needs a real, absolute `href` to parse - a
      // bare `{ pathname, href: "/items" }` stub throws inside axios itself.
      vi.stubGlobal("location", { pathname: "/items", href: "http://localhost:3000/items" });
      server.use(
        http.get(`${BASE_URL}/secure`, () =>
          HttpResponse.json({ success: false, error: { code: "UNAUTHORIZED", message: "Expired" } }, { status: 401 }),
        ),
      );

      await expect(apiClient.get("/secure")).rejects.toBeInstanceOf(ApiError);

      expect(window.location.href).toBe("/login");
    });

    it("does not re-trigger a redirect when already on /login (avoids a redirect loop)", async () => {
      vi.stubGlobal("location", { pathname: "/login", href: "http://localhost:3000/login" });
      server.use(
        http.get(`${BASE_URL}/secure`, () =>
          HttpResponse.json({ success: false, error: { code: "UNAUTHORIZED", message: "Bad login" } }, { status: 401 }),
        ),
      );

      await expect(apiClient.get("/secure")).rejects.toBeInstanceOf(ApiError);

      expect(window.location.href).toBe("http://localhost:3000/login");
    });
  });

  it("wraps a network failure (no response) as a NETWORK_ERROR ApiError instead of throwing raw", async () => {
    server.use(http.get(`${BASE_URL}/unreachable`, () => HttpResponse.error()));

    await expect(apiClient.get("/unreachable")).rejects.toMatchObject({ code: "NETWORK_ERROR" });
  });
});
