import ProductManager from "@/components/admin/products/ProductManager";
import { requireAdmin } from "@/lib/auth/guards";

export default async function ProductsPage() {
  const admin = await requireAdmin();
  return <ProductManager role={admin.role} />;
}
