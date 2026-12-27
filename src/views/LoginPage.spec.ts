import { flushPromises, mount } from "@vue/test-utils";
import { HttpResponse, http } from "msw/http";
import { createPinia } from "pinia";
import { describe, expect, it, vi } from "vitest";
import { createMemoryHistory, createRouter } from "vue-router";

import { server } from "@/test/msw-server";

import LoginPage from "./LoginPage.vue";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

function mountPage() {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: "/", component: LoginPage }] });
  return mount(LoginPage, { global: { plugins: [createPinia(), router] } });
}

describe("LoginPage", () => {
  it("shows validation messages and sends nothing when the form is empty", async () => {
    // No handler registered: any request would fail the test through MSW.
    const wrapper = mountPage();

    await wrapper.find("form").trigger("submit");
    await flushPromises();

    expect(wrapper.text()).toContain("Enter a valid email address");
    expect(wrapper.text()).toContain("Password is required");
  });

  it("submits valid credentials", async () => {
    let body: unknown;
    server.use(
      http.post(`${BASE_URL}/auth/login`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({
          success: true,
          data: { token: "jwt", user: { id: 1, email: "a@b.com", name: "A" } },
        });
      }),
    );
    const wrapper = mountPage();

    await wrapper.find('input[type="email"]').setValue("a@b.com");
    await wrapper.find('input[type="password"]').setValue("secret");
    await wrapper.find("form").trigger("submit");

    await vi.waitFor(() => expect(body).toEqual({ email: "a@b.com", password: "secret" }));
  });
});
