import { db } from "@/prisma/db";
import { cleanupProductImages, prepareProductImages, readProductSaveRequest } from "@/lib/product-image-request";
import { getApiAdmin } from "@/lib/auth/api";
import { productSchema } from "@/lib/validations/products";

export async function GET(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const params = new URL(request.url).searchParams;
  const products = await db.orm.public.Product.include("category")
    .include("images", (images) => images.orderBy((image) => image.sortOrder.asc()))
    .include("specifications", (specifications) => specifications.orderBy((specification) => specification.sortOrder.asc()))
    .orderBy((product) => product.sortOrder.asc()).all();
  const search = params.get("q")?.trim().toLocaleLowerCase();
  const status = params.get("status");
  const categoryId = Number(params.get("categoryId"));
  return Response.json({ products: products.filter((product) =>
    (!search || product.name.toLocaleLowerCase().includes(search) || product.slug.includes(search)) &&
    (!status || product.status === status) && (!params.has("categoryId") || product.categoryId === categoryId)
  ) });
}

export async function POST(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const requestData = await readProductSaveRequest(request);
  if ("error" in requestData) return Response.json({ error: requestData.error }, { status: requestData.status });
  const parsed = productSchema.safeParse(requestData.body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid product." }, { status: 400 });
  const { specifications, images, ...data } = parsed.data;
  const preparedImages = await prepareProductImages(images, requestData.files);
  if ("error" in preparedImages) return Response.json({ error: preparedImages.error }, { status: preparedImages.status });
  try {
    const product = await db.transaction(async (tx) => {
      const created = await tx.orm.public.Product.create({ ...data, publishedAt: data.status === "PUBLISHED" ? new Date() : null });
      for (const [sortOrder, item] of specifications.entries()) await tx.orm.public.ProductSpecification.create({ productId: created.id, ...item, sortOrder });
      for (const [sortOrder, item] of preparedImages.images.entries()) await tx.orm.public.ProductImage.create({ productId: created.id, ...item, altText: item.altText || null, caption: item.caption || null, sortOrder });
      return created;
    });
    return Response.json({ product }, { status: 201 });
  } catch {
    await cleanupProductImages(preparedImages.uploadedPublicIds);
    return Response.json({ error: "Could not create product. Check its category and make sure the slug is unique." }, { status: 409 });
  }
}
