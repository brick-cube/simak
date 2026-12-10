import { hashPassword } from "@/lib/auth/password";
import { getApiAdmin } from "@/lib/auth/api";
import { updateAdminUserSchema } from "@/lib/validations/admin-users";
import { db } from "@/prisma/db";

type RouteContext = { params: Promise<{ id: string }> };
async function getId(context: RouteContext) {
  const id = Number((await context.params).id);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  if (auth.admin?.role !== "ADMIN") return Response.json({ error: "Only administrators can edit admin users." }, { status: 403 });
  const id = await getId(context);
  if (!id) return Response.json({ error: "Invalid admin user id." }, { status: 400 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = updateAdminUserSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid admin user." }, { status: 400 });
  const target = await db.orm.public.AdminUser.where({ id }).first();
  if (!target) return Response.json({ error: "Admin user not found." }, { status: 404 });
  const nextRole = parsed.data.role ?? target.role;
  const nextActive = parsed.data.isActive ?? target.isActive;
  const losesAdminAccess = target.role === "ADMIN" && target.isActive && (nextRole !== "ADMIN" || !nextActive);
  if (id === auth.admin.id && (nextRole !== "ADMIN" || !nextActive)) {
    return Response.json({ error: "You cannot remove your own active administrator access." }, { status: 409 });
  }
  if (losesAdminAccess) {
    const administrators = await db.orm.public.AdminUser.select("id", "role", "isActive").all();
    const otherActiveAdmins = administrators.filter((user) => user.id !== id && user.role === "ADMIN" && user.isActive).length;
    if (otherActiveAdmins === 0) return Response.json({ error: "At least one active administrator account must remain." }, { status: 409 });
  }
  try {
    const updates: {
      name?: string;
      email?: string;
      passwordHash?: string;
      role?: "ADMIN" | "EDITOR";
      isActive?: boolean;
    } = {};
    if (parsed.data.name !== undefined) updates.name = parsed.data.name;
    if (parsed.data.email !== undefined) updates.email = parsed.data.email;
    if (parsed.data.role !== undefined) updates.role = parsed.data.role;
    if (parsed.data.isActive !== undefined) updates.isActive = parsed.data.isActive;
    if (parsed.data.password) updates.passwordHash = await hashPassword(parsed.data.password);
    await db.transaction(async (tx) => {
      await tx.orm.public.AdminUser.where({ id }).update(updates);
      if (!nextActive || parsed.data.password) {
        await tx.orm.public.AdminSession.where({ adminId: id, revokedAt: null }).update({ revokedAt: new Date() });
      }
    });
    const user = await db.orm.public.AdminUser.where({ id }).first();
    return Response.json({ user: user && { id: user.id, name: user.name, email: user.email, role: user.role, isActive: user.isActive, lastLoginAt: user.lastLoginAt, createdAt: user.createdAt } });
  } catch { return Response.json({ error: "Could not update account. An account with that email may already exist." }, { status: 409 }); }
}
