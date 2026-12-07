import { getApiAdmin } from "@/lib/auth/api";
import { corporatePageSections, corporatePageSchema, corporateSlugs } from "@/lib/validations/content";
import { db } from "@/prisma/db";

type RouteContext = { params: Promise<{ slug: string }> };
const pageTitles: Record<(typeof corporateSlugs)[number], string> = {
  home: "Home", "about-isfc": "About ISFC", "facilities-capabilities": "Facilities & Capabilities",
  products: "Products", "quality-certifications": "Quality & Certifications", sustainability: "Sustainability",
  "news-media": "News & Media", careers: "Careers", contact: "Contact",
};

async function getSlug(context: RouteContext) {
  const { slug } = await context.params;
  return (corporateSlugs as readonly string[]).includes(slug) ? slug as (typeof corporateSlugs)[number] : null;
}

export async function GET(_request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const slug = await getSlug(context);
  if (!slug) return Response.json({ error: "Corporate page not found." }, { status: 404 });
  const page = await db.orm.public.Page.where({ slug }).include("sections", (sections) => sections.orderBy((section) => section.sortOrder.asc())).first();
  const configuredSections = corporatePageSections[slug];
  return Response.json({ page: {
    slug,
    title: page?.title ?? pageTitles[slug],
    navigationLabel: page?.navigationLabel ?? "",
    excerpt: page?.excerpt ?? "",
    seoTitle: page?.seoTitle ?? "",
    seoDescription: page?.seoDescription ?? "",
    ogImageUrl: page?.ogImageUrl ?? "",
    sections: configuredSections.map((config) => {
      const section = page?.sections.find((item) => item.sectionKey === config.key);
      return { sectionKey: config.key, label: config.label, heading: section?.heading ?? "", subheading: section?.subheading ?? "", body: section?.body ?? "", imageUrl: section?.imageUrl ?? "", imageAlt: section?.imageAlt ?? "" };
    }),
  } });
}

export async function PUT(request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const slug = await getSlug(context);
  if (!slug) return Response.json({ error: "Corporate page not found." }, { status: 404 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = corporatePageSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid page content." }, { status: 400 });
  const allowedSections = corporatePageSections[slug];
  const sectionKeys = parsed.data.sections.map((section) => section.sectionKey);
  if (sectionKeys.length !== allowedSections.length || sectionKeys.some((key) => !allowedSections.some((section) => section.key === key)) || new Set(sectionKeys).size !== sectionKeys.length) {
    return Response.json({ error: "Section keys must match the static sections configured for this page." }, { status: 400 });
  }
  const current = await db.orm.public.Page.where({ slug }).first();
  try {
    await db.transaction(async (tx) => {
      let pageId: number;
      if (current) {
        pageId = current.id;
        await tx.orm.public.Page.where({ id: pageId }).update({ title: parsed.data.title, navigationLabel: parsed.data.navigationLabel || null, excerpt: parsed.data.excerpt || null, seoTitle: parsed.data.seoTitle || null, seoDescription: parsed.data.seoDescription || null, ogImageUrl: parsed.data.ogImageUrl || null });
      } else {
        const created = await tx.orm.public.Page.create({ slug, title: parsed.data.title, navigationLabel: parsed.data.navigationLabel || null, excerpt: parsed.data.excerpt || null, seoTitle: parsed.data.seoTitle || null, seoDescription: parsed.data.seoDescription || null, ogImageUrl: parsed.data.ogImageUrl || null, status: "PUBLISHED", publishedAt: new Date() });
        pageId = created.id;
      }
      for (const section of parsed.data.sections) {
        const config = allowedSections.find((item) => item.key === section.sectionKey);
        if (!config) continue;
        const existing = await tx.orm.public.PageSection.where({ pageId, sectionKey: section.sectionKey }).first();
        const values = { type: "IMAGE_TEXT" as const, heading: section.heading || null, subheading: section.subheading || null, body: section.body || null, imageUrl: section.imageUrl || null, imageAlt: section.imageAlt || null, sortOrder: config.sortOrder, isVisible: true };
        if (existing) await tx.orm.public.PageSection.where({ id: existing.id }).update(values);
        else await tx.orm.public.PageSection.create({ pageId, sectionKey: section.sectionKey, ...values });
      }
    });
    return Response.json({ success: true });
  } catch { return Response.json({ error: "Could not save corporate page content." }, { status: 409 }); }
}
