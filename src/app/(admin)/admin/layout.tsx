
import { requireAdmin } from "@/lib/auth/guards";
import AdminShell from "@/components/admin/AdminShell";

export const instant = false;

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const admin = await requireAdmin();

  return (
    <AdminShell admin={admin}>
      {children}
    </AdminShell>
  );
}
