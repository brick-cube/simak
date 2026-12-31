import { db } from "@/prisma/db";
import { deleteCloudinaryAsset, uploadCloudinaryImage } from "@/lib/cloudinary";
import { getApiAdmin } from "@/lib/auth/api";
import { readCategorySaveRequest } from "@/lib/product-image-request";
import { categorySchema } from "@/lib/validations/products";

export async function GET() {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const categories = await db.orm.public.ProductCategory.orderBy((category) => category.sortOrder.asc()).all();
  return Response.json({ categories });
}

export async function POST(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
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
    const category = await db.orm.public.ProductCategory.create({ ...parsed.data, imageUrl: uploaded?.url ?? (parsed.data.imageUrl || null) });
    return Response.json({ category }, { status: 201 });
  } catch {
    if (uploaded) { try { await deleteCloudinaryAsset(uploaded.publicId); } catch { /* Keep the category error as the useful response. */ } }
    return Response.json({ error: "Could not create category. Check that its slug is unique." }, { status: 409 });
  }
}
