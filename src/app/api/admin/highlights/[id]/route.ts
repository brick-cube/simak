import { getApiAdmin } from "@/lib/auth/api";
import { highlightSchema } from "@/lib/validations/content";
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
  if (!id) return Response.json({ error: "Invalid highlight id." }, { status: 400 });
  const highlight = await db.orm.public.HomepageHighlight.where({ id }).include("product").include("newsArticle").first();
  return highlight ? Response.json({ highlight }) : Response.json({ error: "Highlight not found." }, { status: 404 });
}

export async function PUT(request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid highlight id." }, { status: 400 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = highlightSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid highlight." }, { status: 400 });
  const current = await db.orm.public.HomepageHighlight.where({ id }).first();
  if (!current) return Response.json({ error: "Highlight not found." }, { status: 404 });
  const data = parsed.data;
  try {
    const highlight = await db.orm.public.HomepageHighlight.where({ id }).update({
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
    return Response.json({ highlight });
  } catch { return Response.json({ error: "Could not save highlight. Check its linked item and try again." }, { status: 409 }); }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  if (auth.admin?.role !== "ADMIN") return Response.json({ error: "Only administrators can delete highlights." }, { status: 403 });
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid highlight id." }, { status: 400 });
  const existing = await db.orm.public.HomepageHighlight.where({ id }).first();
  if (!existing) return Response.json({ error: "Highlight not found." }, { status: 404 });
  await db.orm.public.HomepageHighlight.where({ id }).delete();
  return Response.json({ success: true });
}
