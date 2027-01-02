import { Suspense } from "react";
import NewsArticleContent from "@/components/site/NewsArticleContent";

export default function NewsArticlePage({ params }: { params: Promise<{ articleSlug: string }> }) {
  return <Suspense fallback={<main className="min-h-[60vh] bg-[#f4f7fb]" aria-busy="true" />}><ArticleData params={params} /></Suspense>;
}

async function ArticleData({ params }: { params: Promise<{ articleSlug: string }> }) {
  const { articleSlug } = await params;
  return <NewsArticleContent slug={articleSlug} />;
}
