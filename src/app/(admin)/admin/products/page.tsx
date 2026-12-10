import ProductManager from "@/components/admin/products/ProductManager";
import { requireAdmin } from "@/lib/auth/guards";
import { io } from "next/cache";

export const instant = false;

export default async function ProductsPage() {
  await io();
  const admin = await requireAdmin();
  return <ProductManager role={admin.role} />;
}
