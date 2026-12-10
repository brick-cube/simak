import { getApiAdmin } from "@/lib/auth/api";
import { db } from "@/prisma/db";

export async function GET(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const params = new URL(request.url).searchParams;
  const enquiries = await db.orm.public.ContactEnquiry
    .select("id", "name", "email", "phone", "company", "subject", "message", "status", "adminNotes", "createdAt", "updatedAt")
    .orderBy((enquiry) => enquiry.createdAt.desc())
    .all();
  const status = params.get("status");
  const query = params.get("q")?.trim().toLocaleLowerCase();
  return Response.json({ enquiries: enquiries.filter((enquiry) =>
    (!status || enquiry.status === status) &&
    (!query || [enquiry.name, enquiry.email, enquiry.company ?? "", enquiry.subject ?? "", enquiry.message].some((value) => value.toLocaleLowerCase().includes(query)))
  ) });
}
