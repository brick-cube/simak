import Link from "next/link";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import { ArrowLeft, ArrowUpRight, FileText } from "lucide-react";
import CorporatePageHeader from "./CorporatePageHeader";
import NewsCard, { NewsCover, NewsMeta } from "./NewsCard";
import SiteFooter from "./SiteFooter";
import { getNewsFooter, getPublishedNews, newsDate, safeAttachmentUrl, type NewsPreview } from "@/lib/site-news";
import { sanitizeArticleContent } from "@/lib/news-article-content";
import { db } from "@/prisma/db";

export default async function NewsArticleContent({ slug }: { slug: string }) {
  await io();
  const article = await db.orm.public.NewsArticle.where({ slug, status: "PUBLISHED" })
    .include("attachments", (attachments) => attachments.orderBy((attachment) => attachment.sortOrder.asc())).first();
  if (!article) notFound();
  const [articles, footer] = await Promise.all([getPublishedNews(), getNewsFooter()]);
  const preview: NewsPreview = { id: article.id, title: article.title, slug: article.slug, excerpt: article.excerpt,
    coverImageUrl: article.coverImageUrl, coverImageAlt: article.coverImageAlt, authorName: article.authorName, publishedAt: newsDate(article.publishedAt) };
  const related = articles.filter((item) => item.id !== article.id).slice(0, 3);
  const attachments = article.attachments.flatMap((item) => {
    const url = safeAttachmentUrl(item.url);
    return url ? [{ id: item.id, title: item.title, url }] : [];
  });
  const content = sanitizeArticleContent(article.content);
  const plainText = !/<[a-z][\s\S]*>/i.test(content);

  return <main className="bg-[#f4f7fb] text-[#12345c]">
    <CorporatePageHeader title={article.title} navigationLabel={article.title} excerpt={article.excerpt}
      breadcrumbs={[{ label: "News & Media", href: "/news-media" }, { label: article.title }]} />
    <article className="mx-auto max-w-7xl px-5 py-10 sm:px-10 sm:py-14 lg:px-16">
      {article.coverImageUrl && <div className="group mb-8 overflow-hidden rounded-[24px] sm:mb-12 [&>div]:aspect-[16/9] lg:[&>div]:aspect-[2.15]">
        <NewsCover article={preview} priority />
      </div>}
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_270px] lg:gap-14">
        <div className="rounded-[20px] border border-[#d7e2e9] bg-white p-6 sm:p-10">
          <NewsMeta article={preview} />
          <div className={"news-article-body mt-6 text-base leading-[1.8] text-[#344a60] sm:text-lg [&_img]:my-6 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl " + (plainText ? "whitespace-pre-line" : "")}
            dangerouslySetInnerHTML={{ __html: content }} />
          <Link href="/news-media" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#075a9b] hover:underline">
            <ArrowLeft size={16} /> Back to news
          </Link>
        </div>
        {attachments.length > 0 && <aside className="rounded-[20px] border border-[#d7e2e9] bg-white p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Media downloads</h2>
          <div className="mt-3 divide-y divide-[#d7e2e9]">{attachments.map((item) =>
            <a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 py-3 text-sm font-semibold text-[#075a9b] hover:underline">
              <FileText size={18} className="shrink-0" /><span className="flex-1">{item.title}</span><ArrowUpRight size={15} />
            </a>)}</div>
        </aside>}
      </div>
    </article>
    {related.length > 0 && <section className="border-t border-[#d7e2e9] bg-white">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-10 sm:py-14 lg:px-16">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-3xl font-semibold tracking-tight">More stories</h2>
          <Link href="/news-media" className="inline-flex items-center gap-2 text-sm font-semibold text-[#075a9b] hover:underline">All news <ArrowUpRight size={16} /></Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">{related.map((item) => <NewsCard key={item.id} article={item} />)}</div>
      </div>
    </section>}
    <SiteFooter details={footer} />
  </main>;
}
