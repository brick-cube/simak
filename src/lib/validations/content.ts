import { z } from "zod";

const nullableText = (max: number) => z.string().trim().max(max).nullable().optional();
const urlOrEmpty = z.union([z.string().trim().url().max(2048), z.literal("")]).nullable().optional();
const safeLink = z.string().trim().max(2048).refine((value) =>
  value === "" || (value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")) || /^https:\/\//i.test(value),
  "Use a site-relative path or an HTTPS URL.",
).nullable().optional();

export const highlightSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: nullableText(2000),
  eyebrow: nullableText(100),
  imageUrl: urlOrEmpty,
  imageAlt: nullableText(255),
  ctaLabel: nullableText(100),
  ctaUrl: safeLink,
  productId: z.number().int().positive().nullable().optional(),
  newsArticleId: z.number().int().positive().nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  sortOrder: z.number().int().min(0).max(10000).default(0),
  startsAt: z.string().datetime().nullable().optional(),
  endsAt: z.string().datetime().nullable().optional(),
}).superRefine((value, context) => {
  if (value.startsAt && value.endsAt && new Date(value.endsAt) < new Date(value.startsAt)) {
    context.addIssue({ code: "custom", path: ["endsAt"], message: "End time must be after the start time." });
  }
  if (value.productId && value.newsArticleId) {
    context.addIssue({ code: "custom", path: ["newsArticleId"], message: "A highlight can link to a product or a news article, not both." });
  }
});

export const corporateSlugs = [
  "home", "about-isfc", "facilities-capabilities", "products",
  "quality-certifications", "sustainability", "news-media", "careers", "contact",
] as const;

export const corporatePageSections: Record<(typeof corporateSlugs)[number], { key: string; label: string; sortOrder: number }[]> = {
  home: [{ key: "home-introduction", label: "Company introduction", sortOrder: 0 }],
  "about-isfc": [
    { key: "company-profile", label: "Company profile", sortOrder: 0 },
    { key: "vision-mission", label: "Vision and mission", sortOrder: 1 },
  ],
  "facilities-capabilities": [
    { key: "facilities-overview", label: "Facilities overview", sortOrder: 0 },
    { key: "capabilities", label: "Capabilities", sortOrder: 1 },
  ],
  products: [{ key: "products-introduction", label: "Products introduction", sortOrder: 0 }],
  "quality-certifications": [
    { key: "quality-commitment", label: "Quality commitment", sortOrder: 0 },
    { key: "certifications-introduction", label: "Certifications introduction", sortOrder: 1 },
  ],
  sustainability: [{ key: "sustainability-introduction", label: "Sustainability introduction", sortOrder: 0 }],
  "news-media": [{ key: "news-introduction", label: "News and media introduction", sortOrder: 0 }],
  careers: [{ key: "careers-introduction", label: "Careers introduction", sortOrder: 0 }],
  contact: [{ key: "contact-details", label: "Contact details", sortOrder: 0 }],
};

export const corporatePageSchema = z.object({
  title: z.string().trim().min(1).max(180),
  navigationLabel: nullableText(100),
  excerpt: nullableText(2000),
  seoTitle: nullableText(180),
  seoDescription: nullableText(500),
  ogImageUrl: urlOrEmpty,
  sections: z.array(z.object({
    sectionKey: z.string().min(1).max(100),
    heading: nullableText(180),
    subheading: nullableText(240),
    body: nullableText(10000),
    imageUrl: urlOrEmpty,
    imageAlt: nullableText(255),
  })).max(10),
});
