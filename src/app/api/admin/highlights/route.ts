import { getApiAdmin } from "@/lib/auth/api";
import { highlightSchema } from "@/lib/validations/content";
import { db } from "@/prisma/db";

export async function GET() {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const highlights = await db.orm.public.HomepageHighlight
    .include("product")
    .include("newsArticle")
    .orderBy((item) => item.sortOrder.asc())
    .all();
  return Response.json({ highlights });
}

export async function POST(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = highlightSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid highlight." }, { status: 400 });
  const data = parsed.data;
  try {
    const highlight = await db.orm.public.HomepageHighlight.create({
      ...data,
      description: data.description || null,
      eyebrow: data.eyebrow || null,
      imageUrl: data.imageUrl || null,
      imageAlt: data.imageAlt || null,
      ctaLabel: data.ctaLabel || null,
      ctaUrl: data.ctaUrl || null,
      productId: data.productId || null,
      newsArticleId: data.newsArticleId || null,
      startsAt: data.startsAt ? new Date(data.startsAt) : null,
      endsAt: data.endsAt ? new Date(data.endsAt) : null,
    });
    return Response.json({ highlight }, { status: 201 });
  } catch { return Response.json({ error: "Could not save highlight. Check its linked item and try again." }, { status: 409 }); }
}
