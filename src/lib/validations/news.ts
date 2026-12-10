import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).nullable().optional();
const optionalUrl = z.union([z.string().trim().url().max(2048), z.literal("")]).nullable().optional();

export const newsArticleSchema = z.object({
  title: z.string().trim().min(1).max(180),
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens."),
  excerpt: optionalText(1000),
  content: z.string().trim().min(1, "Article content is required.").max(100000),
  coverImageUrl: optionalUrl,
  coverImageAlt: optionalText(255),
  authorName: optionalText(120),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  publishedAt: z.string().datetime().nullable().optional(),
  seoTitle: optionalText(180),
  seoDescription: optionalText(500),
  attachments: z.array(z.object({
    title: z.string().trim().min(1).max(180),
    url: z.string().trim().url().max(2048),
  })).max(50).default([]),
});
