import { Suspense } from "react";
import NewsListing from "@/components/site/NewsListing";

export default function NewsPage() {
  return <Suspense fallback={<main className="min-h-[60vh] bg-[#f4f7fb]" aria-busy="true" />}><NewsListing /></Suspense>;
}
