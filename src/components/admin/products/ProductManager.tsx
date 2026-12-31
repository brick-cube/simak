"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type Category = { id: number; name: string; slug: string };
type Product = { id: number; name: string; slug: string; status: string; summary: string | null; category: Category; images: { url: string }[] };

export default function ProductManager({ role }: { role: "ADMIN" | "EDITOR" }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (status) params.set("status", status);
      if (categoryId) params.set("categoryId", categoryId);
      const [productResponse, categoryResponse] = await Promise.all([fetch(`/api/admin/products?${params}`), fetch("/api/admin/product-categories")]);
      if (!productResponse.ok || !categoryResponse.ok) throw new Error("Could not load products.");
      const [productData, categoryData] = await Promise.all([productResponse.json(), categoryResponse.json()]);
      setProducts(productData.products);
      setCategories(categoryData.categories);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load products."); }
    finally { setLoading(false); }
  }, [search, status, categoryId]);
  useEffect(() => { void load(); }, [load]);

  async function removeProduct(product: Product) {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    const response = await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) { toast.error(data.error ?? "Could not delete product."); return; }
    toast.success("Product deleted.");
    void load();
  }

  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="text-sm font-semibold text-primary">WEBSITE CONTENT</p><h1 className="mt-1 text-3xl font-bold">Products</h1><p className="mt-2 text-sm text-muted">Manage catalog entries, images and publishing. Preparations and cuts are managed on each product category.</p></div>
      <div className="flex gap-2"><Link href="/admin/products/categories" className="rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold hover:border-primary">Categories</Link><Link href="/admin/products/new" className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover">Add product</Link></div>
    </div>
    <section className="rounded-xl border border-border bg-surface p-4">
      <div className="grid gap-3 md:grid-cols-[1fr_190px_220px]">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products…" className="rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary" />
        <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2.5 text-sm"><option value="">All statuses</option><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select>
        <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="rounded-lg border border-border bg-surface px-3 py-2.5 text-sm"><option value="">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
      </div>
    </section>
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-4"><h2 className="font-semibold">Product catalog</h2><span className="text-sm text-muted">{products.length} products</span></div>
      {loading ? <p className="p-8 text-center text-sm text-muted">Loading products…</p> : products.length === 0 ? <div className="p-10 text-center"><p className="font-semibold">No products found</p><p className="mt-1 text-sm text-muted">Add a product or adjust your filters.</p></div> : <div className="divide-y divide-border">
        {products.map((product) => <article key={product.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:px-5">
          <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface-secondary text-xs font-semibold text-muted">{product.images[0] ? <img src={product.images[0].url} alt="" className="size-full object-cover" /> : "IMG"}</div>
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{product.name}</h3><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${product.status === "PUBLISHED" ? "bg-success/10 text-success" : product.status === "ARCHIVED" ? "bg-muted-background text-muted" : "bg-warning/10 text-warning"}`}>{product.status.toLowerCase()}</span></div><p className="mt-1 text-sm text-muted">{product.category.name} · /{product.slug}</p></div>
          <div className="flex gap-2"><Link href={`/admin/products/${product.id}/edit`} className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:border-primary hover:text-primary">Edit</Link>{role === "ADMIN" && <button type="button" onClick={() => void removeProduct(product)} className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-danger hover:border-danger">Delete</button>}</div>
        </article>)}
      </div>}
    </section>
  </div>;
}
