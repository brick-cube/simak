import { db } from "@/prisma/db";
import { getApiAdmin } from "@/lib/auth/api";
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
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid category." }, { status: 400 });
  try {
    const category = await db.orm.public.ProductCategory.where({ id }).update({ ...parsed.data, imageUrl: parsed.data.imageUrl || null });
    return Response.json({ category });
  } catch { return Response.json({ error: "Could not update category. Check that its slug is unique." }, { status: 409 }); }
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
