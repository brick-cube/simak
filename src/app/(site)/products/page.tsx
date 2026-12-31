import { Suspense } from "react";
import ProductsLandingContent from "@/components/site/ProductsLandingContent";

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsPageFallback />}>
      <ProductsLandingContent />
    </Suspense>
  );
}

function ProductsPageFallback() {
  return (
    <main className="animate-pulse" aria-hidden="true">
      <div className="h-[320px] bg-hero-deep" />
      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-16 sm:grid-cols-2 sm:px-10 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-[420px] rounded-[24px] bg-surface-secondary" />
        ))}
      </div>
    </main>
  );
}
