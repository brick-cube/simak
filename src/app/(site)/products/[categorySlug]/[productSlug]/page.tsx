import { Suspense } from "react";
import ProductDetailContent from "@/components/site/ProductDetailContent";

export default function ProductDetailPage({ params }: {
  params: Promise<{ categorySlug: string; productSlug: string }>;
}) {
  return <Suspense fallback={<main className="mx-auto max-w-7xl px-6 py-16" aria-busy="true"><div className="h-80 animate-pulse rounded-2xl bg-surface-secondary" /></main>}>
    <ProductDetailData params={params} />
  </Suspense>;
}

async function ProductDetailData({ params }: { params: Promise<{ categorySlug: string; productSlug: string }> }) {
  const { categorySlug, productSlug } = await params;
  return <ProductDetailContent categorySlug={categorySlug} productSlug={productSlug} />;
}
