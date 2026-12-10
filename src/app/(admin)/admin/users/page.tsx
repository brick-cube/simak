import AdminUsersManager from "@/components/admin/users/AdminUsersManager";
import { requireAdmin } from "@/lib/auth/guards";
import { io } from "next/cache";

export const instant = false;

export default async function AdminUsersPage() {
  await io();
  const admin = await requireAdmin();
  if (admin.role !== "ADMIN") return <section className="rounded-xl border border-border bg-surface p-8"><h1 className="text-xl font-bold">Administrator access required</h1><p className="mt-2 text-sm text-muted">Your editor account cannot manage admin users.</p></section>;
  return <AdminUsersManager currentAdminId={admin.id} />;
}
