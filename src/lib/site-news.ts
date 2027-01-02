import "server-only";
import { db } from "@/prisma/db";

export function newsDate(value: unknown): string | null {
  if (!value) return null;
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function formatNewsDate(value: string | null) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(value));
}

export async function getPublishedNews() {
  const articles = await db.orm.public.NewsArticle.where({ status: "PUBLISHED" })
    .select("id", "title", "slug", "excerpt", "coverImageUrl", "coverImageAlt", "authorName", "publishedAt")
    .orderBy((article) => article.publishedAt.desc({ nulls: "last" })).all();
  return articles.map((article) => ({ ...article, publishedAt: newsDate(article.publishedAt) }));
}

export type NewsPreview = Awaited<ReturnType<typeof getPublishedNews>>[number];

export async function getNewsFooter() {
  const rows = await db.orm.public.SiteSetting.all();
  const settings = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return {
    company: settings.company_name || "International Sea Food Company (SAOC)",
    address: settings.contact_address || "Duqm, Sultanate of Oman",
    email: settings.contact_email || "sales@isfc.om",
    phone: settings.contact_phone || "+968 9138 4383",
    text: settings.footer_text,
  };
}

export function safeAttachmentUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch { return null; }
}
