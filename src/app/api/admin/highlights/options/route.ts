import { getApiAdmin } from "@/lib/auth/api";
import { db } from "@/prisma/db";

export async function GET() {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const [products, articles] = await Promise.all([
    db.orm.public.Product.select("id", "name", "status").orderBy((product) => product.name.asc()).all(),
    db.orm.public.NewsArticle.select("id", "title", "status").orderBy((article) => article.title.asc()).all(),
  ]);
  return Response.json({ products, articles });
}
