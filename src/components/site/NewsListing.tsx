import { io } from "next/cache";
import CorporatePageHeader from "./CorporatePageHeader";
import NewsCard from "./NewsCard";
import SiteFooter from "./SiteFooter";
import { getNewsFooter, getPublishedNews } from "@/lib/site-news";
import { db } from "@/prisma/db";

export default async function NewsListing() {
  await io();
  const [articles, footer, page] = await Promise.all([
    getPublishedNews(), getNewsFooter(),
    db.orm.public.Page.where({ slug: "news-media", status: "PUBLISHED" }).first(),
  ]);
  const [featured, ...rest] = articles;
  return <main className="bg-[#f4f7fb]">
    <CorporatePageHeader title={page?.title || "News & Media"} navigationLabel="News & Media"
      excerpt={page?.excerpt || "The latest stories, announcements and updates from SIMAK."} />
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-10 sm:py-14 lg:px-16">
      {featured ? <>
        <NewsCard article={featured} featured />
        {rest.length > 0 && <section className="mt-12 sm:mt-16" aria-labelledby="latest-news">
          <div className="mb-6 flex items-center gap-3"><span className="h-0.5 w-8 bg-gradient-to-r from-[#123c70] to-[#46d5f5]" />
            <h2 id="latest-news" className="text-2xl font-semibold tracking-tight text-[#12345c] sm:text-3xl">More stories</h2></div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{rest.map((article) => <NewsCard key={article.id} article={article} />)}</div>
        </section>}
      </> : <div className="rounded-2xl border border-dashed border-[#cbdbe4] bg-white p-8 text-[#526477]">
        No news articles are published yet. Please check back for updates.
      </div>}
    </div>
    <SiteFooter details={footer} />
  </main>;
}
