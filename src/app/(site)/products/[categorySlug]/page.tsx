import { Suspense } from "react";
import ProductCategoryContent from "@/components/site/ProductCategoryContent";

export default function ProductCategoryPage(props: PageProps<"/products/[categorySlug]">) {
  return (
    <Suspense fallback={<CategoryPageFallback />}>
      <ProductCategoryData params={props.params} />
    </Suspense>
  );
}

async function ProductCategoryData({
  params,
}: Pick<PageProps<"/products/[categorySlug]">, "params">) {
  const { categorySlug } = await params;
  return <ProductCategoryContent categorySlug={categorySlug} />;
}

function CategoryPageFallback() {
  return (
    <main className="animate-pulse" aria-hidden="true">
      <div className="h-[320px] bg-hero-deep" />
      <div className="mx-auto my-16 h-[520px] max-w-7xl rounded-[32px] bg-surface-secondary" />
    </main>
  );
}
