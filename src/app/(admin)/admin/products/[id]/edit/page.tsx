import { notFound } from "next/navigation";
import ProductEditor from "@/components/admin/products/ProductEditor";

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]/edit">) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  return <ProductEditor productId={id} />;
}
