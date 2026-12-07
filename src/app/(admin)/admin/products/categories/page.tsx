import CategoryManager from "@/components/admin/products/CategoryManager";
import { requireAdmin } from "@/lib/auth/guards";

export default async function ProductCategoriesPage() {
  const admin = await requireAdmin();
  return <CategoryManager role={admin.role} />;
}
