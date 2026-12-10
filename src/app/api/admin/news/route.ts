import { getApiAdmin } from "@/lib/auth/api";
import { deleteCloudinaryAsset, uploadNewsCover } from "@/lib/cloudinary";
import { sanitizeArticleContent } from "@/lib/news-article-content";
import { readNewsSaveRequest } from "@/lib/news-request";
import { newsArticleSchema } from "@/lib/validations/news";
import { db } from "@/prisma/db";

export async function GET(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const params = new URL(request.url).searchParams;
  const articles = await db.orm.public.NewsArticle
    .include("attachments", (attachments) => attachments.orderBy((attachment) => attachment.sortOrder.asc()))
    .orderBy((article) => article.publishedAt.desc({ nulls: "last" }))
    .all();
  const search = params.get("q")?.trim().toLocaleLowerCase();
  const status = params.get("status");
  return Response.json({ articles: articles.filter((article) =>
    (!search || article.title.toLocaleLowerCase().includes(search) || article.slug.includes(search)) &&
    (!status || article.status === status)
  ) });
}

export async function POST(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const requestData = await readNewsSaveRequest(request);
  if ("error" in requestData) return Response.json({ error: requestData.error }, { status: requestData.status });
  const parsed = newsArticleSchema.safeParse(requestData.body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid article." }, { status: 400 });
  const { attachments, ...articleData } = parsed.data;
  let uploadedCover: { url: string; publicId: string } | null = null;
  if (requestData.coverFile) {
    try { uploadedCover = await uploadNewsCover(requestData.coverFile); }
    catch (error) {
      const message = error instanceof Error ? error.message : "";
      console.error("Cloudinary news cover upload failed:", message || "Unknown provider error.");
      const status = message.includes("not configured") ? 503 : message.includes("Cover images") || message.includes("Use a JPEG") ? 400 : 502;
      return Response.json({ error: status === 503 ? "Cover image upload is not configured on the server." : status === 400 ? message : "Cloudinary could not upload the cover image." }, { status });
    }
  }
  try {
    const article = await db.transaction(async (tx) => {
      const created = await tx.orm.public.NewsArticle.create({
        ...articleData,
        excerpt: articleData.excerpt || null,
        coverImageUrl: uploadedCover?.url ?? articleData.coverImageUrl ?? null,
        coverImageAlt: articleData.coverImageAlt || null,
        authorName: articleData.authorName || null,
        content: sanitizeArticleContent(articleData.content),
        seoTitle: articleData.seoTitle || null,
        seoDescription: articleData.seoDescription || null,
        publishedAt: articleData.status === "PUBLISHED" ? (articleData.publishedAt ? new Date(articleData.publishedAt) : new Date()) : null,
      });
      for (const [sortOrder, attachment] of attachments.entries()) {
        await tx.orm.public.NewsAttachment.create({ newsArticleId: created.id, ...attachment, sortOrder });
      }
      return created;
    });
    return Response.json({ article }, { status: 201 });
  } catch {
    if (uploadedCover) { try { await deleteCloudinaryAsset(uploadedCover.publicId); } catch { /* Keep the database error as the useful response. */ } }
    return Response.json({ error: "Could not create article. Check that its slug is unique." }, { status: 409 });
  }
}
