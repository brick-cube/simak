"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Option = { id: number; status: string };
type Product = Option & { name: string };
type Article = Option & { title: string };
type Values = { title: string; description: string; eyebrow: string; imageUrl: string; imageAlt: string; ctaLabel: string; ctaUrl: string; productId: number | null; newsArticleId: number | null; status: "DRAFT" | "PUBLISHED" | "ARCHIVED"; sortOrder: number; startsAt: string; endsAt: string };
const empty: Values = { title: "", description: "", eyebrow: "", imageUrl: "", imageAlt: "", ctaLabel: "", ctaUrl: "", productId: null, newsArticleId: null, status: "DRAFT", sortOrder: 0, startsAt: "", endsAt: "" };
const input = "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary";
function toLocalDateTime(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="grid gap-1.5 text-sm font-medium">{label}{children}</label>; }

export default function HighlightEditor({ highlightId }: { highlightId?: number }) {
  const router = useRouter();
  const [form, setForm] = useState<Values>(empty);
  const [products, setProducts] = useState<Product[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(Boolean(highlightId));
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [optionResponse, itemResponse] = await Promise.all([fetch("/api/admin/highlights/options"), highlightId ? fetch(`/api/admin/highlights/${highlightId}`) : Promise.resolve(null)]);
        const optionData = await optionResponse.json(); if (!optionResponse.ok) throw new Error(optionData.error ?? "Could not load linked items.");
        if (active) { setProducts(optionData.products); setArticles(optionData.articles); }
        if (itemResponse) {
          const itemData = await itemResponse.json(); if (!itemResponse.ok) throw new Error(itemData.error ?? "Could not load highlight.");
          const item = itemData.highlight;
          if (active) setForm({ title: item.title, description: item.description ?? "", eyebrow: item.eyebrow ?? "", imageUrl: item.imageUrl ?? "", imageAlt: item.imageAlt ?? "", ctaLabel: item.ctaLabel ?? "", ctaUrl: item.ctaUrl ?? "", productId: item.productId, newsArticleId: item.newsArticleId, status: item.status, sortOrder: item.sortOrder, startsAt: toLocalDateTime(item.startsAt), endsAt: toLocalDateTime(item.endsAt) });
        }
      } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load highlight."); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [highlightId]);
  function update<K extends keyof Values>(key: K, value: Values[K]) { setForm((current) => ({ ...current, [key]: value })); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null, endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null, productId: form.productId || null, newsArticleId: form.newsArticleId || null };
      const response = await fetch(highlightId ? `/api/admin/highlights/${highlightId}` : "/api/admin/highlights", { method: highlightId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not save highlight.");
      toast.success(highlightId ? "Highlight updated." : "Highlight created."); router.push("/admin/highlights"); router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save highlight."); }
    finally { setSaving(false); }
  }
  if (loading) return <p className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted">Loading highlight…</p>;
  return <form onSubmit={save} className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><Link href="/admin/highlights" className="text-sm font-medium text-primary">← Homepage highlights</Link><h1 className="mt-3 text-3xl font-bold">{highlightId ? "Edit highlight" : "New highlight"}</h1><p className="mt-2 text-sm text-muted">Create a hero banner, call to action or featured content item.</p></div><button disabled={saving} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Saving…" : "Save highlight"}</button></div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]"><div className="space-y-6"><section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">Content</h2><Field label="Title"><input required maxLength={180} value={form.title} onChange={(event) => update("title", event.target.value)} className={input} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Eyebrow / type"><input maxLength={100} placeholder="Hero banner, Featured product…" value={form.eyebrow} onChange={(event) => update("eyebrow", event.target.value)} className={input} /></Field><Field label="Image URL"><input type="url" value={form.imageUrl} onChange={(event) => update("imageUrl", event.target.value)} className={input} /></Field></div><Field label="Image alt text"><input maxLength={255} value={form.imageAlt} onChange={(event) => update("imageAlt", event.target.value)} className={input} /></Field><Field label="Description"><textarea rows={5} maxLength={2000} value={form.description} onChange={(event) => update("description", event.target.value)} className={input} /></Field></section>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">Call to action and featured item</h2><div className="grid gap-4 sm:grid-cols-2"><Field label="Button label"><input maxLength={100} value={form.ctaLabel} onChange={(event) => update("ctaLabel", event.target.value)} className={input} /></Field><Field label="Button URL"><input maxLength={2048} placeholder="/contact or https://…" value={form.ctaUrl} onChange={(event) => update("ctaUrl", event.target.value)} className={input} /></Field></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Featured product"><select value={form.productId ?? ""} onChange={(event) => { update("productId", event.target.value ? Number(event.target.value) : null); if (event.target.value) update("newsArticleId", null); }} className={input}><option value="">No product</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name} ({product.status.toLowerCase()})</option>)}</select></Field><Field label="Featured news article"><select value={form.newsArticleId ?? ""} onChange={(event) => { update("newsArticleId", event.target.value ? Number(event.target.value) : null); if (event.target.value) update("productId", null); }} className={input}><option value="">No article</option>{articles.map((article) => <option key={article.id} value={article.id}>{article.title} ({article.status.toLowerCase()})</option>)}</select></Field></div><p className="text-xs text-muted">Link a product or article, or leave both empty.</p></section></div>
    <aside className="space-y-6"><section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">Publishing</h2><Field label="Status"><select value={form.status} onChange={(event) => update("status", event.target.value as Values["status"])} className={input}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></Field><Field label="Order"><input type="number" min={0} max={10000} value={form.sortOrder} onChange={(event) => update("sortOrder", Number(event.target.value))} className={input} /></Field><Field label="Show from"><input type="datetime-local" value={form.startsAt} onChange={(event) => update("startsAt", event.target.value)} className={input} /></Field><Field label="Show until"><input type="datetime-local" value={form.endsAt} onChange={(event) => update("endsAt", event.target.value)} className={input} /></Field><p className="text-xs leading-5 text-muted">Schedule dates are optional. The public site can use them to control visibility.</p></section></aside></div>
  </form>;
}
