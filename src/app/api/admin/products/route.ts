import { db } from "@/prisma/db";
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
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid product." }, { status: 400 });
  const { specifications, images, ...data } = parsed.data;
  try {
    const product = await db.transaction(async (tx) => {
      const created = await tx.orm.public.Product.create({ ...data, publishedAt: data.status === "PUBLISHED" ? new Date() : null });
      for (const [sortOrder, item] of specifications.entries()) await tx.orm.public.ProductSpecification.create({ productId: created.id, ...item, sortOrder });
      for (const [sortOrder, item] of images.entries()) await tx.orm.public.ProductImage.create({ productId: created.id, ...item, altText: item.altText || null, caption: item.caption || null, sortOrder });
      return created;
    });
    return Response.json({ product }, { status: 201 });
  } catch { return Response.json({ error: "Could not create product. Check its category and make sure the slug is unique." }, { status: 409 }); }
}
