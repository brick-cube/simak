import { getApiAdmin } from "@/lib/auth/api";
import { enquiryUpdateSchema } from "@/lib/validations/enquiries";
import { db } from "@/prisma/db";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const id = Number((await context.params).id);
  if (!Number.isSafeInteger(id) || id < 1) return Response.json({ error: "Invalid enquiry id." }, { status: 400 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = enquiryUpdateSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid enquiry update." }, { status: 400 });
  const current = await db.orm.public.ContactEnquiry.where({ id }).first();
  if (!current) return Response.json({ error: "Enquiry not found." }, { status: 404 });
  const updated = await db.orm.public.ContactEnquiry.where({ id }).update(parsed.data);
  return Response.json({ enquiry: updated });
}
