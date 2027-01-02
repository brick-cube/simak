import { z } from "zod";
import { db } from "@/prisma/db";
import { getPublicProductRanges } from "@/lib/site-products";

const enquirySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  company: z.string().trim().max(180).optional(),
  message: z.string().trim().min(1).max(5000),
  productSlug: z.string().min(1).max(120),
  intent: z.enum(["Request a quote", "Private label"]),
  preparation: z.string().max(120).optional(),
  cut: z.string().max(120).optional(),
  website: z.string().max(200).optional(),
});

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return Response.json({ error: "Expected JSON." }, { status: 415 });
  }
  let body: unknown;
  try { body = await request.json(); }
  catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: "Please check your enquiry details." }, { status: 400 });
  const data = parsed.data;
  if (data.website) return Response.json({ ok: true });
  try {
    const ranges = await getPublicProductRanges();
    const range = ranges.find((item) => item.products.some((product) => product.slug === data.productSlug));
    const product = range?.products.find((item) => item.slug === data.productSlug);
    if (!range || !product) return Response.json({ error: "Product not found." }, { status: 404 });
    if ((data.preparation && data.preparation !== product.packingMedium && !range.preparations.includes(data.preparation)) || (data.cut && data.cut !== product.cut && !range.cuts.includes(data.cut))) {
      return Response.json({ error: "Please select valid range preferences." }, { status: 400 });
    }
    const preferences = [data.preparation && `Packing medium: ${data.preparation}`, data.cut && `Cut: ${data.cut}`].filter(Boolean);
    await db.orm.public.ContactEnquiry.create({
      name: data.name, email: data.email, company: data.company || null,
      subject: `${data.intent} — ${product.name}`,
      message: [data.message, ...preferences].join("\n\n"),
      status: "NEW",
    });
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return Response.json({ error: "Could not send your enquiry. Please try again." }, { status: 500 });
  }
}
