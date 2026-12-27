import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";

import { server } from "@/test/msw-server";

import { ItemService } from "./item.service";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

describe("ItemService.list", () => {
  it("sends page/pageSize as query params and returns items with pagination meta", async () => {
    server.use(
      http.get(`${BASE_URL}/items`, ({ request }) => {
        const url = new URL(request.url);
        expect(url.searchParams.get("page")).toBe("2");
        expect(url.searchParams.get("pageSize")).toBe("5");
        return HttpResponse.json({
          success: true,
          data: [
            {
              id: 1,
              name: "First item",
              description: null,
              userId: 1,
              createdAt: "2026-01-01",
              updatedAt: "2026-01-01",
            },
          ],
          meta: { pagination: { page: 2, pageSize: 5, total: 6 } },
        });
      }),
    );

    const result = await ItemService.list({ page: 2, pageSize: 5 });

    expect(result.data).toHaveLength(1);
    expect(result.meta.pagination).toEqual({ page: 2, pageSize: 5, total: 6 });
  });
});

describe("ItemService.create", () => {
  it("posts the payload and returns the unwrapped created item", async () => {
    server.use(
      http.post(`${BASE_URL}/items`, async ({ request }) => {
        const body = await request.json();
        expect(body).toEqual({ name: "New item", description: "desc" });
        return HttpResponse.json(
          {
            success: true,
            data: { id: 9, name: "New item", description: "desc", userId: 1, createdAt: "t", updatedAt: "t" },
          },
          { status: 201 },
        );
      }),
    );

    const item = await ItemService.create({ name: "New item", description: "desc" });

    expect(item).toMatchObject({ id: 9, name: "New item" });
  });
});

describe("ItemService.remove", () => {
  it("sends a DELETE to the item's URL and resolves with no return value", async () => {
    let deletedPath = "";
    server.use(
      http.delete(`${BASE_URL}/items/:id`, ({ params }) => {
        deletedPath = String(params.id);
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await expect(ItemService.remove(42)).resolves.toBeUndefined();
    expect(deletedPath).toBe("42");
  });
});
