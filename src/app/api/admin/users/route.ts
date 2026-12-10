import { hashPassword } from "@/lib/auth/password";
import { getApiAdmin } from "@/lib/auth/api";
import { createAdminUserSchema } from "@/lib/validations/admin-users";
import { db } from "@/prisma/db";

export async function GET() {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  if (auth.admin?.role !== "ADMIN") return Response.json({ error: "Only administrators can manage admin users." }, { status: 403 });
  const users = await db.orm.public.AdminUser
    .select("id", "name", "email", "role", "isActive", "lastLoginAt", "createdAt")
    .orderBy((user) => user.createdAt.desc())
    .all();
  return Response.json({ users });
}

export async function POST(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  if (auth.admin?.role !== "ADMIN") return Response.json({ error: "Only administrators can create admin users." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = createAdminUserSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid admin user." }, { status: 400 });
  try {
    const user = await db.orm.public.AdminUser.create({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
      role: parsed.data.role,
      isActive: parsed.data.isActive,
    });
    return Response.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, isActive: user.isActive } }, { status: 201 });
  } catch { return Response.json({ error: "Could not create account. An account with that email may already exist." }, { status: 409 }); }
}
