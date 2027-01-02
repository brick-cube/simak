import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Newspaper } from "lucide-react";
import { formatNewsDate, type NewsPreview } from "@/lib/site-news";

export function NewsCover({ article, priority = false }: { article: NewsPreview; priority?: boolean }) {
  return <div className="relative aspect-[16/10] overflow-hidden bg-[#e4eff6]">
    {article.coverImageUrl ? <Image src={article.coverImageUrl} alt={article.coverImageAlt || article.title}
      fill unoptimized priority={priority} sizes="(max-width: 640px) 95vw, (max-width: 1024px) 50vw, 45vw"
      className="object-cover transition-transform duration-500 group-hover:scale-[1.025]" /> :
      <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_20%_10%,#c9e5f5,transparent_65%),linear-gradient(135deg,#e9f3f8,#c9deed)] text-[#197cae]">
        <Newspaper size={42} strokeWidth={1.3} aria-hidden="true" />
      </div>}
  </div>;
}

export function NewsMeta({ article }: { article: NewsPreview }) {
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#526477]">
    {article.publishedAt && <time dateTime={article.publishedAt}>{formatNewsDate(article.publishedAt)}</time>}
    {article.authorName && <><span aria-hidden="true" className="size-1 rounded-full bg-[#197cae]" /><span>{article.authorName}</span></>}
  </div>;
}

export default function NewsCard({ article, featured = false }: { article: NewsPreview; featured?: boolean }) {
  return <article className="group overflow-hidden rounded-[22px] border border-[#d7e2e9] bg-white transition-shadow hover:shadow-[0_12px_36px_rgba(18,60,112,0.09)]">
    <Link href={`/news-media/${encodeURIComponent(article.slug)}`} className={featured ? "grid h-full lg:grid-cols-[1.15fr_1fr]" : "flex h-full flex-col"}>
      <div className={featured ? "lg:[&>div]:h-full lg:[&>div]:min-h-[310px] lg:[&>div]:aspect-auto" : ""}><NewsCover article={article} priority={featured} /></div>
      <div className={`flex flex-1 flex-col items-start ${featured ? "justify-center p-6 sm:p-9 lg:p-10" : "p-5 sm:p-6"}`}>
        {featured && <span className="mb-4 rounded-full bg-[#e8f3f9] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#17678d]">Featured story</span>}
        <NewsMeta article={article} />
        <h2 className={`mt-3 font-semibold leading-tight tracking-[-0.035em] text-[#12345c] ${featured ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>{article.title}</h2>
        {article.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#526477] sm:text-base">{article.excerpt}</p>}
        <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-[#075a9b]">Read article <ArrowUpRight size={16} /></span>
      </div>
    </Link>
  </article>;
}
