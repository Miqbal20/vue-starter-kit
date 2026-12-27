import { mount, RouterLinkStub } from "@vue/test-utils";
import { HttpResponse, http } from "msw/http";
import { afterEach, describe, expect, it, vi } from "vitest";

import ResourceFormModal from "@/components/ui/ResourceFormModal.vue";
import { server } from "@/test/msw-server";

import RolesListPage from "./RolesListPage.vue";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const role = { id: 1, name: "Editor", description: "Old text", createdAt: "2026-01-01", updatedAt: "2026-01-01" };

afterEach(() => {
  document.body.innerHTML = "";
});

describe("RolesListPage", () => {
  it("sends an empty description when the user clears it while editing", async () => {
    let body: unknown;
    server.use(
      http.get(`${BASE_URL}/roles`, () => HttpResponse.json({ success: true, data: [role] })),
      http.put(`${BASE_URL}/roles/1`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ success: true, data: role });
      }),
    );
    const wrapper = mount(RolesListPage, { global: { stubs: { RouterLink: RouterLinkStub } } });
    await vi.waitFor(() => expect(wrapper.text()).toContain("Old text"));

    await wrapper
      .findAll("button")
      .find((button) => button.text() === "Edit")!
      .trigger("click");
    wrapper.findComponent(ResourceFormModal).vm.$emit("submit", { name: "Editor", description: "" });

    await vi.waitFor(() => expect(body).toEqual({ name: "Editor", description: "" }));
  });
});
