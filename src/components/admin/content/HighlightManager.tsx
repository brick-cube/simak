"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type Highlight = { id: number; title: string; eyebrow: string | null; status: string; sortOrder: number; startsAt: string | null; endsAt: string | null; product: { name: string } | null; newsArticle: { title: string } | null };
export default function HighlightManager({ role }: { role: "ADMIN" | "EDITOR" }) {
  const [items, setItems] = useState<Highlight[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try { const response = await fetch("/api/admin/highlights"); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not load homepage highlights."); setItems(data.highlights); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not load homepage highlights."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function remove(item: Highlight) {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    const response = await fetch(`/api/admin/highlights/${item.id}`, { method: "DELETE" }); const data = await response.json();
    if (!response.ok) { toast.error(data.error ?? "Could not delete highlight."); return; }
    toast.success("Highlight deleted."); void load();
  }
  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-primary">WEBSITE CONTENT</p><h1 className="mt-1 text-3xl font-bold">Homepage highlights</h1><p className="mt-2 text-sm text-muted">Manage hero banners, calls to action and featured items.</p></div><Link href="/admin/highlights/new" className="w-fit rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Add highlight</Link></div>
    <section className="overflow-hidden rounded-xl border border-border bg-surface"><div className="flex justify-between border-b border-border px-5 py-4"><h2 className="font-semibold">Homepage content</h2><span className="text-sm text-muted">{items.length} items</span></div>{loading ? <p className="p-8 text-center text-sm text-muted">Loading highlights…</p> : items.length === 0 ? <div className="p-10 text-center"><p className="font-semibold">No highlights yet</p><p className="mt-1 text-sm text-muted">Add a hero banner or featured item for the homepage.</p></div> : <div className="divide-y divide-border">{items.map((item) => <article key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-5"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{item.title}</h3><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.status === "PUBLISHED" ? "bg-success/10 text-success" : item.status === "ARCHIVED" ? "bg-muted-background text-muted" : "bg-warning/10 text-warning"}`}>{item.status.toLowerCase()}</span></div><p className="mt-1 text-sm text-muted">{item.eyebrow || "Highlight"} · Order {item.sortOrder}{item.product ? ` · Product: ${item.product.name}` : ""}{item.newsArticle ? ` · News: ${item.newsArticle.title}` : ""}</p></div><div className="flex gap-2"><Link href={`/admin/highlights/${item.id}/edit`} className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:border-primary">Edit</Link>{role === "ADMIN" && <button onClick={() => void remove(item)} className="rounded-lg border border-border px-3 py-2 text-sm text-danger hover:border-danger">Delete</button>}</div></article>)}</div>}</section>
  </div>;
}
