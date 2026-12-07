import { db } from "@/prisma/db";
import { getApiAdmin } from "@/lib/auth/api";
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
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid category." }, { status: 400 });
  try {
    const category = await db.orm.public.ProductCategory.create({ ...parsed.data, imageUrl: parsed.data.imageUrl || null });
    return Response.json({ category }, { status: 201 });
  } catch { return Response.json({ error: "Could not create category. Check that its slug is unique." }, { status: 409 }); }
}
