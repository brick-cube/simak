import "server-only";

import { redirect } from "next/navigation";

import { getCurrentSession } from "./session";

export async function requireAdmin() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }

  return session.admin;
}

export async function requireRole(
  allowedRoles: Array<"ADMIN" | "EDITOR">
) {
  const admin = await requireAdmin();

  if (!allowedRoles.includes(admin.role)) {
    redirect("/admin/unauthorized");
  }

  return admin;
}

export async function getAuthenticatedAdmin() {
  return getCurrentSession();
}