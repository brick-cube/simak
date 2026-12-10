import { z } from "zod";

const passwordSchema = z.string().min(12, "Password must be at least 12 characters.").max(72, "Password is too long.").refine((value) => new TextEncoder().encode(value).byteLength <= 72, "Password must not exceed 72 UTF-8 bytes.");

export const createAdminUserSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().trim().toLowerCase().max(254),
  password: passwordSchema,
  role: z.enum(["ADMIN", "EDITOR"]).default("EDITOR"),
  isActive: z.boolean().default(true),
});

export const updateAdminUserSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.email().trim().toLowerCase().max(254).optional(),
  password: passwordSchema.optional(),
  role: z.enum(["ADMIN", "EDITOR"]).optional(),
  isActive: z.boolean().optional(),
}).refine((data) => Object.values(data).some((value) => value !== undefined), "Provide at least one field to update.");
