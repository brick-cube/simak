
import { io } from "next/cache";
import { Suspense } from "react";

import { requireAdmin } from "@/lib/auth/guards";
import AdminShell from "@/components/admin/AdminShell";

export const instant = false;

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout>
    </Suspense>
  );
}

async function AuthenticatedAdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await io();
  const admin = await requireAdmin();

  return (
    <AdminShell admin={admin}>
      {children}
    </AdminShell>
  );
}

function AdminLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="rounded-lg border border-border bg-surface px-5 py-3 text-sm text-muted">
        Checking administrator session…
      </p>
    </div>
  );
}
