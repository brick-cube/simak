import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();
const slugSchema = z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens.");
const imageSchema = z.object({
  url: z.union([z.string().trim().url().max(2048), z.literal("")]).optional(),
  uploadIndex: z.number().int().min(0).max(9).optional(),
  altText: optionalText(255),
  caption: optionalText(500),
}).refine((image) => Boolean(image.url) !== (image.uploadIndex !== undefined), "Each gallery image needs either an image URL or an uploaded file.");

export const categorySchema = z.object({
  name: z.string().trim().min(1).max(120), slug: slugSchema, description: optionalText(2000),
  imageUrl: z.union([z.string().trim().url().max(2048), z.literal("")]).nullable().optional(),
  preparations: z.array(z.string().trim().min(1).max(120)).max(50).default([]),
  cuts: z.array(z.string().trim().min(1).max(120)).max(50).default([]),
  sortOrder: z.number().int().min(0).max(10000).default(0), isActive: z.boolean().default(true),
});

export const productSchema = z.object({
  categoryId: z.number().int().positive(), name: z.string().trim().min(1).max(180), slug: slugSchema,
  summary: optionalText(500), description: optionalText(30000),
  arabicName: optionalText(180), species: optionalText(120),
  packingMedium: optionalText(120), cut: optionalText(120),
  netWeight: optionalText(80), drainedWeight: optionalText(80),
  cansPerCase: optionalText(80), origin: optionalText(120),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  seoTitle: optionalText(180), seoDescription: optionalText(500), sortOrder: z.number().int().min(0).max(10000).default(0),
  images: z.array(imageSchema).max(10).default([]),
});
