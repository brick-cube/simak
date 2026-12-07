import { db } from "@/prisma/db";
import { getApiAdmin } from "@/lib/auth/api";
import { productSchema } from "@/lib/validations/products";

type RouteContext = { params: Promise<{ id: string }> };
async function getId(context: RouteContext) {
  const id = Number((await context.params).id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid product id." }, { status: 400 });
  const product = await db.orm.public.Product.where({ id }).include("category")
    .include("images", (images) => images.orderBy((image) => image.sortOrder.asc()))
    .include("specifications", (specifications) => specifications.orderBy((specification) => specification.sortOrder.asc())).first();
  return product ? Response.json({ product }) : Response.json({ error: "Product not found." }, { status: 404 });
}

export async function PUT(request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid product id." }, { status: 400 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid product." }, { status: 400 });
  const existing = await db.orm.public.Product.where({ id }).first();
  if (!existing) return Response.json({ error: "Product not found." }, { status: 404 });
  const { specifications, images, ...data } = parsed.data;
  try {
    await db.transaction(async (tx) => {
      await tx.orm.public.Product.where({ id }).update({ ...data, publishedAt: data.status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null });
      await tx.orm.public.ProductSpecification.where({ productId: id }).delete();
      await tx.orm.public.ProductImage.where({ productId: id }).delete();
      for (const [sortOrder, item] of specifications.entries()) await tx.orm.public.ProductSpecification.create({ productId: id, ...item, sortOrder });
      for (const [sortOrder, item] of images.entries()) await tx.orm.public.ProductImage.create({ productId: id, ...item, altText: item.altText || null, caption: item.caption || null, sortOrder });
    });
    return Response.json({ success: true });
  } catch { return Response.json({ error: "Could not save product. Check its category and make sure the slug is unique." }, { status: 409 }); }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  if (auth.admin?.role !== "ADMIN") return Response.json({ error: "Only administrators can delete products." }, { status: 403 });
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid product id." }, { status: 400 });
  const product = await db.orm.public.Product.where({ id }).first();
  if (!product) return Response.json({ error: "Product not found." }, { status: 404 });
  await db.orm.public.Product.where({ id }).delete();
  return Response.json({ success: true });
}
