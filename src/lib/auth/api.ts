import { getAuthenticatedAdmin } from "@/lib/auth/guards";

export async function getApiAdmin() {
  const session = await getAuthenticatedAdmin();
  if (!session) return { admin: null, response: Response.json({ error: "Authentication required." }, { status: 401 }) };
  if (!["ADMIN", "EDITOR"].includes(session.admin.role)) return { admin: null, response: Response.json({ error: "You do not have permission to manage CMS content." }, { status: 403 }) };
  return { admin: session.admin, response: null };
}
