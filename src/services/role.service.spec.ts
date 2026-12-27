import { HttpResponse, http } from "msw/http";
import { describe, expect, it } from "vitest";

import { server } from "@/test/msw-server";

import { RoleService } from "./role.service";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;

describe("RoleService permission assignment (no-body PUT/DELETE)", () => {
  it("assignPermission PUTs to /roles/:id/permissions/:permissionId with no body", async () => {
    let hit = false;
    server.use(
      http.put(`${BASE_URL}/roles/:id/permissions/:permissionId`, ({ params }) => {
        expect(params.id).toBe("3");
        expect(params.permissionId).toBe("7");
        hit = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await RoleService.assignPermission(3, 7);

    expect(hit).toBe(true);
  });

  it("revokePermission DELETEs to /roles/:id/permissions/:permissionId", async () => {
    let hit = false;
    server.use(
      http.delete(`${BASE_URL}/roles/:id/permissions/:permissionId`, ({ params }) => {
        expect(params.id).toBe("3");
        expect(params.permissionId).toBe("7");
        hit = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await RoleService.revokePermission(3, 7);

    expect(hit).toBe(true);
  });
});

describe("RoleService.getById", () => {
  it("returns the role together with its assigned permissions", async () => {
    server.use(
      http.get(`${BASE_URL}/roles/:id`, () =>
        HttpResponse.json({
          success: true,
          data: {
            id: 1,
            name: "admin",
            description: "Full access",
            createdAt: "t",
            updatedAt: "t",
            permissions: [{ id: 1, name: "items:read", description: null, createdAt: "t", updatedAt: "t" }],
          },
        }),
      ),
    );

    const role = await RoleService.getById(1);

    expect(role.permissions).toHaveLength(1);
    expect(role.permissions[0].name).toBe("items:read");
  });
});
