import { z } from "zod";

// Mirrors the backend's login validation.
export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
