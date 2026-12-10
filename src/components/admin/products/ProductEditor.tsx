"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Category = { id: number; name: string; isActive: boolean };
type Spec = { label: string; value: string };
type ImageItem = { url: string; altText: string; caption: string; file?: File; preview?: string };
type ProductData = { id: number; categoryId: number; name: string; slug: string; summary: string | null; description: string | null; status: "DRAFT" | "PUBLISHED" | "ARCHIVED"; seoTitle: string | null; seoDescription: string | null; sortOrder: number; specifications: Spec[]; images: ImageItem[] };
const blankImage: ImageItem = { url: "", altText: "", caption: "" };

export default function ProductEditor({ productId }: { productId?: number }) {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({ categoryId: 0, name: "", slug: "", summary: "", description: "", status: "DRAFT" as ProductData["status"], seoTitle: "", seoDescription: "", sortOrder: 0, specifications: [] as Spec[], images: [] as ImageItem[] });
  const [loading, setLoading] = useState(Boolean(productId));
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await fetch("/api/admin/product-categories");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Could not load categories.");
        if (active) { setCategories(data.categories.filter((category: Category) => category.isActive)); if (data.categories[0]) setForm((current) => ({ ...current, categoryId: data.categories[0].id })); }
        if (productId) {
          const productResponse = await fetch(`/api/admin/products/${productId}`);
          const productData = await productResponse.json();
          if (!productResponse.ok) throw new Error(productData.error ?? "Could not load product.");
          const product = productData.product as ProductData;
          if (active) setForm({ categoryId: product.categoryId, name: product.name, slug: product.slug, summary: product.summary ?? "", description: product.description ?? "", status: product.status, seoTitle: product.seoTitle ?? "", seoDescription: product.seoDescription ?? "", sortOrder: product.sortOrder, specifications: product.specifications.map(({ label, value }) => ({ label, value })), images: product.images.map((image) => ({ url: image.url, altText: image.altText ?? "", caption: image.caption ?? "" })) });
        }
      } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load editor."); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [productId]);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) { setForm((current) => ({ ...current, [key]: value })); }
  function updateName(name: string) { setForm((current) => ({ ...current, name, ...(productId ? {} : { slug: name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }) })); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.categoryId) { toast.error("Create a product category first."); return; }
    setSaving(true);
    try {
      const images = form.images.filter((image) => image.file || image.url.trim());
      const payload = { ...form, summary: form.summary || null, description: form.description || null, seoTitle: form.seoTitle || null, seoDescription: form.seoDescription || null, specifications: form.specifications.filter((item) => item.label.trim() && item.value.trim()), images: images.map((image, index) => {
        if (image.file) return { altText: image.altText || null, caption: image.caption || null, uploadIndex: index };
        return { url: image.url, altText: image.altText || null, caption: image.caption || null };
      }) };
      const formData = new FormData();
      formData.set("product", JSON.stringify(payload));
      images.forEach((image, index) => { if (image.file) formData.set(`image-${index}`, image.file); });
      const response = await fetch(productId ? `/api/admin/products/${productId}` : "/api/admin/products", { method: productId ? "PUT" : "POST", body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save product.");
      toast.success(productId ? "Product updated." : "Product created.");
      router.push("/admin/products"); router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save product."); }
    finally { setSaving(false); }
  }
  if (loading) return <p className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted">Loading product…</p>;

  return <form onSubmit={save} className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><Link href="/admin/products" className="text-sm font-medium text-primary">← Products</Link><h1 className="mt-3 text-3xl font-bold">{productId ? "Edit product" : "New product"}</h1><p className="mt-2 text-sm text-muted">Product details and related content for the website catalog.</p></div><button disabled={saving || categories.length === 0} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover disabled:opacity-50">{saving ? "Saving…" : "Save product"}</button></div>
    {!categories.length && <div className="rounded-lg border border-warning/30 bg-warning/10 p-4 text-sm text-warning">A category is required. <Link className="font-semibold underline" href="/admin/products/categories">Create a category</Link> first.</div>}
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">Product details</h2><div className="grid gap-4 sm:grid-cols-2"><Field label="Product name"><input required maxLength={180} value={form.name} onChange={(event) => updateName(event.target.value)} className={inputClass} /></Field><Field label="Category"><select required value={form.categoryId} onChange={(event) => update("categoryId", Number(event.target.value))} className={inputClass}><option value={0}>Select category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></Field></div><Field label="URL slug"><input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={120} value={form.slug} onChange={(event) => update("slug", event.target.value)} className={inputClass} /><span className="text-xs text-muted">Lowercase letters, numbers and hyphens.</span></Field><Field label="Summary"><textarea maxLength={500} rows={3} value={form.summary} onChange={(event) => update("summary", event.target.value)} className={inputClass} /></Field><Field label="Description"><textarea maxLength={30000} rows={8} value={form.description} onChange={(event) => update("description", event.target.value)} className={inputClass} /></Field></section>
        <section className="space-y-4 rounded-xl border border-border bg-surface p-5"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Specifications</h2><p className="mt-1 text-xs text-muted">Add technical facts shown with the product.</p></div><button type="button" onClick={() => update("specifications", [...form.specifications, { label: "", value: "" }])} className={secondaryButton}>Add row</button></div>{form.specifications.length === 0 && <p className="rounded-lg bg-surface-secondary p-4 text-sm text-muted">No specifications added.</p>}{form.specifications.map((spec, index) => <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]" key={index}><input aria-label="Specification label" placeholder="Label" value={spec.label} onChange={(event) => update("specifications", form.specifications.map((item, i) => i === index ? { ...item, label: event.target.value } : item))} className={inputClass} /><input aria-label="Specification value" placeholder="Value" value={spec.value} onChange={(event) => update("specifications", form.specifications.map((item, i) => i === index ? { ...item, value: event.target.value } : item))} className={inputClass} /><button type="button" onClick={() => update("specifications", form.specifications.filter((_, i) => i !== index))} className="rounded-lg border border-border px-3 text-sm text-danger">Remove</button></div>)}</section>
        <section className="space-y-4 rounded-xl border border-border bg-surface p-5"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Image gallery</h2><p className="mt-1 text-xs text-muted">Upload JPEG, PNG, WebP or AVIF images to Cloudinary when you save. Maximum 10 images, 5 MB each.</p></div><button type="button" disabled={form.images.length >= 10} onClick={() => update("images", [...form.images, { ...blankImage }])} className={`${secondaryButton} disabled:opacity-50`}>Add image</button></div>{form.images.length === 0 && <p className="rounded-lg bg-surface-secondary p-4 text-sm text-muted">No gallery images added.</p>}{form.images.map((image, index) => <div className="grid gap-3 rounded-lg border border-border p-3" key={index}><div className="flex items-center justify-between"><span className="text-sm font-medium">Image {index + 1}</span><button type="button" onClick={() => { if (image.preview) URL.revokeObjectURL(image.preview); update("images", form.images.filter((_, i) => i !== index)); }} className="text-sm text-danger">Remove</button></div><label className="grid gap-1.5 text-sm font-medium">Choose image file<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (image.preview) URL.revokeObjectURL(image.preview); const preview = URL.createObjectURL(file); update("images", form.images.map((item, i) => i === index ? { ...item, file, preview, url: "" } : item)); }} className="block w-full text-sm text-muted file:mr-4 file:rounded-lg file:border-0 file:bg-primary-light file:px-3 file:py-2 file:text-sm file:font-semibold file:text-primary" /></label>{(image.preview || image.url) && <img src={image.preview || image.url} alt={image.altText} className="max-h-48 w-fit rounded-lg border border-border object-contain" />}<Field label="Or use an existing image URL"><input type="url" aria-label="Image URL" placeholder="https://…" value={image.url} onChange={(event) => { if (image.preview) URL.revokeObjectURL(image.preview); update("images", form.images.map((item, i) => i === index ? { ...item, url: event.target.value, file: undefined, preview: undefined } : item)); }} className={inputClass} /></Field><div className="grid gap-3 sm:grid-cols-2"><input aria-label="Alt text" placeholder="Alt text" value={image.altText} onChange={(event) => update("images", form.images.map((item, i) => i === index ? { ...item, altText: event.target.value } : item))} className={inputClass} /><input aria-label="Caption" placeholder="Caption" value={image.caption} onChange={(event) => update("images", form.images.map((item, i) => i === index ? { ...item, caption: event.target.value } : item))} className={inputClass} /></div></div>)}</section>
      </div>
      <aside className="space-y-6"><section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">Publishing</h2><Field label="Status"><select value={form.status} onChange={(event) => update("status", event.target.value as ProductData["status"])} className={inputClass}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></Field><Field label="Sort order"><input type="number" min={0} max={10000} value={form.sortOrder} onChange={(event) => update("sortOrder", Number(event.target.value))} className={inputClass} /></Field></section><section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">SEO</h2><Field label="SEO title"><input maxLength={180} value={form.seoTitle} onChange={(event) => update("seoTitle", event.target.value)} className={inputClass} /></Field><Field label="SEO description"><textarea rows={5} maxLength={500} value={form.seoDescription} onChange={(event) => update("seoDescription", event.target.value)} className={inputClass} /></Field></section></aside>
    </div>
  </form>;
}

const inputClass = "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary";
const secondaryButton = "rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:border-primary hover:text-primary";
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="grid gap-1.5 text-sm font-medium">{label}{children}</label>; }
