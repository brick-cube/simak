"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type Article = { id: number; title: string; slug: string; excerpt: string | null; status: string; publishedAt: string | null; attachments: { id: number }[] };
export default function NewsManager({ role }: { role: "ADMIN" | "EDITOR" }) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(); if (search.trim()) params.set("q", search.trim()); if (status) params.set("status", status);
      const response = await fetch(`/api/admin/news?${params}`); const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load news articles."); setArticles(data.articles);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load news articles."); }
    finally { setLoading(false); }
  }, [search, status]);
  useEffect(() => { void load(); }, [load]);
  async function remove(article: Article) {
    if (!window.confirm(`Delete “${article.title}”?`)) return;
    const response = await fetch(`/api/admin/news/${article.id}`, { method: "DELETE" }); const data = await response.json();
    if (!response.ok) { toast.error(data.error ?? "Could not delete article."); return; }
    toast.success("Article deleted."); void load();
  }
  return <div className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-primary">WEBSITE CONTENT</p><h1 className="mt-1 text-3xl font-bold">News & Media</h1><p className="mt-2 text-sm text-muted">Publish articles with cover images, attachments and SEO details.</p></div><Link href="/admin/news/new" className="w-fit rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">New article</Link></div>
    <section className="rounded-xl border border-border bg-surface p-4"><div className="grid gap-3 sm:grid-cols-[1fr_220px]"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search articles…" className="rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary" /><select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2.5 text-sm"><option value="">All statuses</option><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></div></section>
    <section className="overflow-hidden rounded-xl border border-border bg-surface"><div className="flex justify-between border-b border-border px-5 py-4"><h2 className="font-semibold">Articles</h2><span className="text-sm text-muted">{articles.length} articles</span></div>{loading ? <p className="p-8 text-center text-sm text-muted">Loading articles…</p> : articles.length === 0 ? <div className="p-10 text-center"><p className="font-semibold">No articles found</p><p className="mt-1 text-sm text-muted">Create an article or change your filters.</p></div> : <div className="divide-y divide-border">{articles.map((article) => <article key={article.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-5"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{article.title}</h3><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${article.status === "PUBLISHED" ? "bg-success/10 text-success" : article.status === "ARCHIVED" ? "bg-muted-background text-muted" : "bg-warning/10 text-warning"}`}>{article.status.toLowerCase()}</span></div><p className="mt-1 text-sm text-muted">/{article.slug}{article.publishedAt ? ` · ${new Date(article.publishedAt).toLocaleDateString()}` : ""} · {article.attachments.length} attachment{article.attachments.length === 1 ? "" : "s"}</p>{article.excerpt && <p className="mt-1 line-clamp-1 text-sm text-muted">{article.excerpt}</p>}</div><div className="flex gap-2"><Link href={`/admin/news/${article.id}/edit`} className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:border-primary">Edit</Link>{role === "ADMIN" && <button onClick={() => void remove(article)} className="rounded-lg border border-border px-3 py-2 text-sm text-danger hover:border-danger">Delete</button>}</div></article>)}</div>}</section></div>;
}
