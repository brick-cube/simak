import { getApiAdmin } from "@/lib/auth/api";
import { signNewsImageUpload } from "@/lib/cloudinary";

export async function POST(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  let body: unknown;
  try { body = await request.json(); }
  catch { return Response.json({ error: "Invalid upload request." }, { status: 400 }); }
  const kind = typeof body === "object" && body !== null && "kind" in body ? body.kind : null;
  if (kind !== "cover" && kind !== "inline") {
    return Response.json({ error: "Invalid image destination." }, { status: 400 });
  }
  try { return Response.json(signNewsImageUpload(kind)); }
  catch { return Response.json({ error: "Cloudinary is not configured on the server." }, { status: 503 }); }
}
