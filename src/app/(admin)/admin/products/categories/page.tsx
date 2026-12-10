import CategoryManager from "@/components/admin/products/CategoryManager";
import { requireAdmin } from "@/lib/auth/guards";
import { io } from "next/cache";

export const instant = false;

export default async function ProductCategoriesPage() {
  await io();
  const admin = await requireAdmin();
  return <CategoryManager role={admin.role} />;
}
