import { z } from "zod";

/** Name + description form shared by items, roles and permissions. Limits mirror the backend. */
export function createResourceSchema(nameMaxLength: number) {
  return z.object({
    name: z.string().min(1, "Name is required").max(nameMaxLength, `Name must be at most ${nameMaxLength} characters`),
    description: z.string().max(2000, "Description must be at most 2000 characters"),
  });
}
