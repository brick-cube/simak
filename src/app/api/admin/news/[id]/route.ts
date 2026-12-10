import { getApiAdmin } from "@/lib/auth/api";
import { deleteCloudinaryAsset, uploadNewsCover } from "@/lib/cloudinary";
import { sanitizeArticleContent } from "@/lib/news-article-content";
import { readNewsSaveRequest } from "@/lib/news-request";
import { newsArticleSchema } from "@/lib/validations/news";
import { db } from "@/prisma/db";

type RouteContext = { params: Promise<{ id: string }> };
async function getId(context: RouteContext) {
  const id = Number((await context.params).id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid article id." }, { status: 400 });
  const article = await db.orm.public.NewsArticle.where({ id })
    .include("attachments", (attachments) => attachments.orderBy((attachment) => attachment.sortOrder.asc()))
    .first();
  return article ? Response.json({ article }) : Response.json({ error: "Article not found." }, { status: 404 });
}

export async function PUT(request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid article id." }, { status: 400 });
  const requestData = await readNewsSaveRequest(request);
  if ("error" in requestData) return Response.json({ error: requestData.error }, { status: requestData.status });
  const parsed = newsArticleSchema.safeParse(requestData.body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid article." }, { status: 400 });
  const current = await db.orm.public.NewsArticle.where({ id }).first();
  if (!current) return Response.json({ error: "Article not found." }, { status: 404 });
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
    await db.transaction(async (tx) => {
      await tx.orm.public.NewsArticle.where({ id }).update({
        ...articleData,
        excerpt: articleData.excerpt || null,
        coverImageUrl: uploadedCover?.url ?? articleData.coverImageUrl ?? null,
        coverImageAlt: articleData.coverImageAlt || null,
        authorName: articleData.authorName || null,
        content: sanitizeArticleContent(articleData.content),
        seoTitle: articleData.seoTitle || null,
        seoDescription: articleData.seoDescription || null,
        publishedAt: articleData.status === "PUBLISHED" ? (articleData.publishedAt ? new Date(articleData.publishedAt) : (current.publishedAt ?? new Date())) : null,
      });
      await tx.orm.public.NewsAttachment.where({ newsArticleId: id }).delete();
      for (const [sortOrder, attachment] of attachments.entries()) {
        await tx.orm.public.NewsAttachment.create({ newsArticleId: id, ...attachment, sortOrder });
      }
    });
    return Response.json({ success: true });
  } catch {
    if (uploadedCover) { try { await deleteCloudinaryAsset(uploadedCover.publicId); } catch { /* Keep the database error as the useful response. */ } }
    return Response.json({ error: "Could not save article. Check that its slug is unique." }, { status: 409 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  if (auth.admin?.role !== "ADMIN") return Response.json({ error: "Only administrators can delete news articles." }, { status: 403 });
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid article id." }, { status: 400 });
  const article = await db.orm.public.NewsArticle.where({ id }).first();
  if (!article) return Response.json({ error: "Article not found." }, { status: 404 });
  await db.orm.public.NewsArticle.where({ id }).delete();
  return Response.json({ success: true });
}
