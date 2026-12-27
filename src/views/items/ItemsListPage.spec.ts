import { mount } from "@vue/test-utils";
import { HttpResponse, http } from "msw/http";
import { afterEach, describe, expect, it, vi } from "vitest";

import ConfirmDialog from "@/components/ui/ConfirmDialog.vue";
import Pagination from "@/components/ui/Pagination.vue";
import ResourceFormModal from "@/components/ui/ResourceFormModal.vue";
import { server } from "@/test/msw-server";
import type { Item } from "@/types/api";

import ItemsListPage from "./ItemsListPage.vue";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

function makeItem(id: number): Item {
  return {
    id,
    name: `Item ${id}`,
    description: "Old text",
    userId: 1,
    createdAt: "2026-01-01",
    updatedAt: "2026-01-01",
  };
}

/** In-memory `/items` endpoint with real page slicing. */
function serveItems(items: Item[]) {
  server.use(
    http.get(`${BASE_URL}/items`, ({ request }) => {
      const params = new URL(request.url).searchParams;
      const page = Number(params.get("page"));
      const pageSize = Number(params.get("pageSize"));
      return HttpResponse.json({
        success: true,
        data: items.slice((page - 1) * pageSize, page * pageSize),
        meta: { pagination: { page, pageSize, total: items.length } },
      });
    }),
  );
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("ItemsListPage", () => {
  it("steps back a page after deleting the only item on the last page", async () => {
    const items = Array.from({ length: 11 }, (_, index) => makeItem(index + 1));
    serveItems(items);
    server.use(
      http.delete(`${BASE_URL}/items/11`, () => {
        items.pop();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const wrapper = mount(ItemsListPage);
    await vi.waitFor(() => expect(wrapper.text()).toContain("Item 1"));

    wrapper.findComponent(Pagination).vm.$emit("update:page", 2);
    await vi.waitFor(() => expect(wrapper.text()).toContain("Item 11"));

    await wrapper
      .findAll("button")
      .find((button) => button.text() === "Delete")!
      .trigger("click");
    wrapper.findComponent(ConfirmDialog).vm.$emit("confirm");

    await vi.waitFor(() => expect(wrapper.text()).toContain("Item 10"));
    expect(wrapper.text()).not.toContain("No items yet");
  });

  it("sends an empty description when the user clears it while editing", async () => {
    serveItems([makeItem(1)]);
    let body: unknown;
    server.use(
      http.put(`${BASE_URL}/items/1`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ success: true, data: makeItem(1) });
      }),
    );
    const wrapper = mount(ItemsListPage);
    await vi.waitFor(() => expect(wrapper.text()).toContain("Item 1"));

    await wrapper
      .findAll("button")
      .find((button) => button.text() === "Edit")!
      .trigger("click");
    wrapper.findComponent(ResourceFormModal).vm.$emit("submit", { name: "Item 1", description: "" });

    await vi.waitFor(() => expect(body).toEqual({ name: "Item 1", description: "" }));
  });
});
