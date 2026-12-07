import { getApiAdmin } from "@/lib/auth/api";
import { corporatePageSections, corporateSlugs } from "@/lib/validations/content";
import { db } from "@/prisma/db";

const pageTitles: Record<(typeof corporateSlugs)[number], string> = {
  home: "Home", "about-isfc": "About ISFC", "facilities-capabilities": "Facilities & Capabilities",
  products: "Products", "quality-certifications": "Quality & Certifications", sustainability: "Sustainability",
  "news-media": "News & Media", careers: "Careers", contact: "Contact",
};

export async function GET() {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const pages = await db.orm.public.Page.include("sections", (sections) => sections.orderBy((section) => section.sortOrder.asc())).all();
  const bySlug = new Map(pages.map((page) => [page.slug, page]));
  return Response.json({ pages: corporateSlugs.map((slug) => {
    const page = bySlug.get(slug);
    return { slug, title: page?.title ?? pageTitles[slug], status: page?.status ?? "DRAFT", updatedAt: page?.updatedAt ?? null, sectionCount: corporatePageSections[slug].length };
  }) });
}
