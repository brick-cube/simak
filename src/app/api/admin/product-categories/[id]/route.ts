import { db } from "@/prisma/db";
import { deleteCloudinaryAsset, uploadCloudinaryImage } from "@/lib/cloudinary";
import { getApiAdmin } from "@/lib/auth/api";
import { readCategorySaveRequest } from "@/lib/product-image-request";
import { categorySchema } from "@/lib/validations/products";

type RouteContext = { params: Promise<{ id: string }> };
async function getId(context: RouteContext) {
  const id = Number((await context.params).id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid category id." }, { status: 400 });
  const requestData = await readCategorySaveRequest(request);
  if ("error" in requestData) return Response.json({ error: requestData.error }, { status: requestData.status });
  const parsed = categorySchema.safeParse(requestData.body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid category." }, { status: 400 });
  let uploaded: { url: string; publicId: string } | null = null;
  if (requestData.imageFile) {
    try { uploaded = await uploadCloudinaryImage(requestData.imageFile, "simak/product-categories"); }
    catch (error) {
      const message = error instanceof Error ? error.message : "";
      console.error("Cloudinary category image upload failed:", message || "Unknown provider error.");
      const status = message.includes("not configured") ? 503 : message.includes("Cover images") || message.includes("Use a JPEG") ? 400 : 502;
      return Response.json({ error: status === 503 ? "Cloudinary is not configured on the server." : status === 400 ? message : `Cloudinary category upload failed: ${message || "Unknown provider error."}` }, { status });
    }
  }
  try {
    const category = await db.orm.public.ProductCategory.where({ id }).update({ ...parsed.data, imageUrl: uploaded?.url ?? (parsed.data.imageUrl || null) });
    return Response.json({ category });
  } catch {
    if (uploaded) { try { await deleteCloudinaryAsset(uploaded.publicId); } catch { /* Keep the category error as the useful response. */ } }
    return Response.json({ error: "Could not update category. Check that its slug is unique." }, { status: 409 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  if (auth.admin?.role !== "ADMIN") return Response.json({ error: "Only administrators can delete categories." }, { status: 403 });
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid category id." }, { status: 400 });
  const category = await db.orm.public.ProductCategory.where({ id }).first();
  if (!category) return Response.json({ error: "Category not found." }, { status: 404 });
  const products = await db.orm.public.Product.where({ categoryId: id }).limit(1).all();
  if (products.length) return Response.json({ error: "Move or delete this category’s products before deleting it." }, { status: 409 });
  await db.orm.public.ProductCategory.where({ id }).delete();
  return Response.json({ success: true });
}
