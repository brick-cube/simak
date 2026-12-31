
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type Admin = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "EDITOR";
};

const navigation = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/admin/dashboard", mark: "DB" },
    ],
  },
  {
    label: "Website Content",
    items: [
      { name: "Corporate Pages", href: "/admin/pages", mark: "PG" },
      { name: "Homepage Highlights", href: "/admin/highlights", mark: "HP" },
      { name: "Products", href: "/admin/products", mark: "PR" },
      { name: "News & Media", href: "/admin/news", mark: "NW" },
    ],
  },
  {
    label: "Assets & Configuration",
    items: [
      { name: "Media Library", href: "/admin/media", mark: "ML" },
      { name: "Enquiries", href: "/admin/enquiries", mark: "EN" },
      { name: "Site Settings", href: "/admin/settings", mark: "ST" },
    ],
  },
  {
    label: "Administration",
    items: [
      { name: "Admin Users", href: "/admin/users", mark: "US" },
    ],
  },
];

export default function AdminShell({
  admin,
  children,
}: {
  admin: Admin;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      toast.success("Logged out successfully");
      router.replace("/admin/login");
      router.refresh();
    } catch {
      toast.error("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-sidebar text-sidebar-foreground transition-transform duration-200 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center border-b border-white/10 px-7">
          <Link href="/admin/dashboard" aria-label="SIMAK admin dashboard" className="flex items-center">
            <Image src="/logo.png" alt="SIMAK" width={160} height={48} priority className="h-10 w-auto object-contain object-left" />
          </Link>
        </div>

        <nav className="sidebar-scrollbar-hidden flex-1 space-y-7 overflow-y-auto px-4 py-7">
          {navigation.map((group) => (
            <div key={group.label}>
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200/60">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/admin/dashboard" &&
                      pathname.startsWith(`${item.href}/`));

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        active
                          ? "bg-sidebar-active text-white shadow-sm"
                          : "text-sidebar-foreground/80 hover:bg-sidebar-hover hover:text-white"
                      }`}
                    >
                      <span
                        className={`flex size-7 items-center justify-center rounded-md text-[9px] font-bold ${
                          active
                            ? "bg-white/15 text-white"
                            : "bg-white/10 text-blue-100"
                        }`}
                      >
                        {item.mark}
                      </span>
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-lg bg-white/5 p-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-500 text-sm font-bold text-white">
              {admin.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {admin.name}
              </p>
              <p className="text-xs text-blue-200">{admin.role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-blue-100 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            {loggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-surface/95 px-5 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-border px-3 py-2 text-sm text-foreground lg:hidden"
            >
              Menu
            </button>

            <div>
              <p className="text-sm font-semibold text-foreground">
                SIMAK Administration
              </p>
              <p className="text-xs text-muted">
                Website Content Management
              </p>
            </div>
          </div>

          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-foreground">
              {admin.name}
            </p>
            <p className="text-xs text-muted">{admin.email}</p>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] p-5 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}


