import Link from "next/link";
import { io } from "next/cache";
import { ArrowDownRight, ArrowRight, ArrowUpRight, FileText, Image, MessageSquare, Package, Plus, Sparkles } from "lucide-react";

import { db } from "@/prisma/db";

type ActivityItem = { id: number; title: string; kind: "Product" | "News article" | "Homepage highlight"; status: string; updatedAt: Date; href: string };

const statCard = "rounded-2xl border border-border bg-surface p-5 shadow-sm";

export const instant = false;

function statusClass(status: string) {
  if (status === "PUBLISHED") return "bg-success/10 text-success";
  if (status === "ARCHIVED") return "bg-muted-background text-muted";
  return "bg-warning/10 text-warning";
}

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata",
  }).format(value);
}

export default async function DashboardPage() {
  // Database client query execution creates per-query UUIDs; keep that work out of prerendering.
  await io();
  const [
    productTotal,
    productPublished,
    productDrafts,
    articleTotal,
    articlePublished,
    articleDrafts,
    publishedHighlights,
    newEnquiries,
    categoryTotal,
    products,
    articles,
    highlights,
  ] = await Promise.all([
    db.orm.public.Product.aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.Product.where({ status: "PUBLISHED" }).aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.Product.where({ status: "DRAFT" }).aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.NewsArticle.aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.NewsArticle.where({ status: "PUBLISHED" }).aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.NewsArticle.where({ status: "DRAFT" }).aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.HomepageHighlight.where({ status: "PUBLISHED" }).aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.ContactEnquiry.where({ status: "NEW" }).aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.ProductCategory.aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.Product.select("id", "name", "status", "updatedAt").orderBy((item) => item.updatedAt.desc()).limit(5).all(),
    db.orm.public.NewsArticle.select("id", "title", "status", "updatedAt").orderBy((item) => item.updatedAt.desc()).limit(5).all(),
    db.orm.public.HomepageHighlight.select("id", "title", "status", "updatedAt").orderBy((item) => item.updatedAt.desc()).limit(5).all(),
  ]);

  const activity: ActivityItem[] = [
    ...products.map((item) => ({ id: item.id, title: item.name, kind: "Product" as const, status: item.status, updatedAt: item.updatedAt, href: `/admin/products/${item.id}/edit` })),
    ...articles.map((item) => ({ id: item.id, title: item.title, kind: "News article" as const, status: item.status, updatedAt: item.updatedAt, href: `/admin/news/${item.id}/edit` })),
    ...highlights.map((item) => ({ id: item.id, title: item.title, kind: "Homepage highlight" as const, status: item.status, updatedAt: item.updatedAt, href: `/admin/highlights/${item.id}/edit` })),
  ].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()).slice(0, 8);
  const draftsToReview = productDrafts.total + articleDrafts.total;

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-sidebar p-7 text-white shadow-sm sm:p-9">
        <div className="absolute -right-14 -top-28 size-80 rounded-full bg-primary/35 blur-3xl" />
        <div className="absolute -bottom-32 right-1/3 size-64 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-200"><Sparkles size={14} /> SIMAK CMS overview</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Your website, at a glance.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100/80">Monitor content, catch up on recent updates, and jump straight into your next task.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/products/new" className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-sidebar transition hover:bg-blue-50"><Plus size={16} /> Add product</Link>
            <Link href="/admin/news/new" className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"><Plus size={16} /> Write article</Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Products" value={productTotal.total} detail={`${productPublished.total} published · ${productDrafts.total} drafts`} href="/admin/products" icon={<Package size={19} />} accent="blue" />
        <StatCard title="News articles" value={articleTotal.total} detail={`${articlePublished.total} published · ${articleDrafts.total} drafts`} href="/admin/news" icon={<FileText size={19} />} accent="violet" />
        <StatCard title="Homepage highlights" value={publishedHighlights.total} detail="Currently marked published" href="/admin/highlights" icon={<Sparkles size={19} />} accent="cyan" />
        <StatCard title="New enquiries" value={newEnquiries.total} detail={newEnquiries.total > 0 ? "Waiting for a response" : "Inbox is up to date"} href="/admin/enquiries" icon={<MessageSquare size={19} />} accent={newEnquiries.total > 0 ? "amber" : "green"} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(300px,0.8fr)]">
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
            <div><h2 className="font-semibold">Recent content</h2><p className="mt-1 text-sm text-muted">Latest changes across products, news and highlights.</p></div>
            <Link href="/admin/products" className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary-hover">Browse content <ArrowRight size={15} /></Link>
          </div>
          {activity.length === 0 ? <div className="p-10 text-center"><div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary-light text-primary"><FileText size={21} /></div><h3 className="mt-4 font-semibold">Your content workspace is ready</h3><p className="mt-1 text-sm text-muted">Create your first product or news article to start filling the website.</p><Link href="/admin/products/new" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><Plus size={15} /> Add a product</Link></div> : <div className="divide-y divide-border">
            {activity.map((item) => <Link key={`${item.kind}-${item.id}`} href={item.href} className="flex items-center gap-4 px-5 py-4 transition hover:bg-surface-secondary/70 sm:px-6">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">{item.kind === "Product" ? <Package size={18} /> : item.kind === "News article" ? <FileText size={18} /> : <Sparkles size={18} />}</div>
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="truncate text-sm font-semibold">{item.title}</p><span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusClass(item.status)}`}>{item.status.toLowerCase()}</span></div><p className="mt-1 text-xs text-muted">{item.kind} · Updated {formatDate(item.updatedAt)}</p></div>
              <ArrowRight size={16} className="shrink-0 text-muted" />
            </Link>)}
          </div>}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between"><div><h2 className="font-semibold">Needs attention</h2><p className="mt-1 text-sm text-muted">Items to review or follow up.</p></div><span className="flex size-10 items-center justify-center rounded-xl bg-warning/10 text-warning"><ArrowDownRight size={19} /></span></div>
            <div className="mt-5 space-y-3">
              <AttentionRow label="Draft products and articles" value={draftsToReview} href="/admin/products" />
              <AttentionRow label="New contact enquiries" value={newEnquiries.total} href="/admin/enquiries" />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between"><div><h2 className="font-semibold">CMS library</h2><p className="mt-1 text-sm text-muted">Your content building blocks.</p></div><span className="flex size-10 items-center justify-center rounded-xl bg-primary-light text-primary"><Image size={19} /></span></div>
            <div className="mt-5 grid grid-cols-2 gap-3"><LibraryCount label="Categories" count={categoryTotal.total} href="/admin/products/categories" /><LibraryCount label="Corporate pages" count={9} href="/admin/pages" /><LibraryCount label="Highlights" count={publishedHighlights.total} href="/admin/highlights" /><LibraryCount label="News articles" count={articleTotal.total} href="/admin/news" /></div>
          </div>

          <div className="rounded-2xl bg-surface-secondary p-5"><h2 className="font-semibold">Quick actions</h2><div className="mt-3 grid gap-2"><QuickAction href="/admin/highlights/new" label="Add homepage highlight" /><QuickAction href="/admin/pages" label="Edit corporate page content" /><QuickAction href="/admin/enquiries" label="Review contact enquiries" /></div></div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ title, value, detail, href, icon, accent }: { title: string; value: number; detail: string; href: string; icon: React.ReactNode; accent: "blue" | "violet" | "cyan" | "amber" | "green" }) {
  const colors = { blue: "bg-primary-light text-primary", violet: "bg-violet-50 text-violet-700", cyan: "bg-cyan-50 text-cyan-700", amber: "bg-warning/10 text-warning", green: "bg-success/10 text-success" };
  return <Link href={href} className={`${statCard} group transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md`}><div className="flex items-center justify-between"><span className="text-sm font-medium text-muted">{title}</span><span className={`flex size-10 items-center justify-center rounded-xl ${colors[accent]}`}>{icon}</span></div><div className="mt-4 flex items-end justify-between"><span className="text-3xl font-bold tracking-tight">{value}</span><ArrowUpRight size={17} className="mb-1 text-muted transition group-hover:text-primary" /></div><p className="mt-1 text-xs text-muted">{detail}</p></Link>;
}

function AttentionRow({ label, value, href }: { label: string; value: number; href: string }) {
  return <Link href={href} className="flex items-center justify-between gap-3 rounded-lg border border-border px-3.5 py-3 transition hover:border-primary/30 hover:bg-surface-secondary"><span className="text-sm text-foreground">{label}</span><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${value ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>{value}</span></Link>;
}

function LibraryCount({ label, count, href }: { label: string; count: number; href: string }) {
  return <Link href={href} className="rounded-xl bg-surface-secondary p-3 transition hover:bg-primary-light"><p className="text-xl font-bold">{count}</p><p className="mt-1 text-xs text-muted">{label}</p></Link>;
}

function QuickAction({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-foreground transition hover:bg-surface hover:text-primary"><span>{label}</span><ArrowRight size={15} className="text-muted" /></Link>;
}
