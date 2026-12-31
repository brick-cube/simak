"use client";

import Image from "next/image";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import { Copy, ImagePlus, Search, Upload } from "lucide-react";
import { toast } from "sonner";

type MediaCategory = "GENERAL" | "BANNER" | "PRODUCT" | "NEWS" | "CERTIFICATE" | "BROCHURE" | "FACILITY" | "SUSTAINABILITY" | "CAREERS";
type MediaAsset = { id: number; title: string; originalName: string; url: string; category: MediaCategory; sizeBytes: number; width: number | null; height: number | null; altText: string | null; createdAt: string };

const categories: { value: MediaCategory; label: string }[] = [
  { value: "FACILITY", label: "Facilities" },
  { value: "GENERAL", label: "General" },
  { value: "BANNER", label: "Banners" },
  { value: "PRODUCT", label: "Products" },
  { value: "NEWS", label: "News" },
  { value: "CERTIFICATE", label: "Certificates" },
  { value: "BROCHURE", label: "Brochures" },
  { value: "SUSTAINABILITY", label: "Sustainability" },
  { value: "CAREERS", label: "Careers" },
];

export default function MediaLibrary() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState<MediaCategory>("FACILITY");
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [filter, setFilter] = useState<MediaCategory | "ALL">("ALL");
  const [search, setSearch] = useState("");

  async function loadAssets() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/media", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load media library.");
      setAssets(data.assets);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load media library.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void loadAssets(); }, []);

  const visibleAssets = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return assets.filter((asset) => (filter === "ALL" || asset.category === filter) && (!term || asset.title.toLocaleLowerCase().includes(term) || asset.originalName.toLocaleLowerCase().includes(term)));
  }, [assets, filter, search]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    if (selected && !title) setTitle(selected.name.replace(/\.[^.]+$/, ""));
  }

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) { toast.error("Choose an image first."); return; }
    setUploading(true);
    const form = new FormData();
    form.set("file", file);
    form.set("category", category);
    form.set("title", title);
    form.set("altText", altText);
    try {
      const response = await fetch("/api/admin/media", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not upload this image.");
      setAssets((current) => [data.asset, ...current]);
      setFilter(category);
      setTitle("");
      setAltText("");
      setFile(null);
      const input = document.getElementById("media-file") as HTMLInputElement | null;
      if (input) input.value = "";
      toast.success("Image added to the media library.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not upload this image.");
    } finally { setUploading(false); }
  }

  async function copyUrl(url: string) {
    try { await navigator.clipboard.writeText(url); toast.success("Image URL copied."); }
    catch { toast.error("Could not copy the image URL."); }
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-action-blue">Assets & configuration</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">Media library</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Store approved website images in Cloudinary and keep them organized by use.</p></div>
        <span className="rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground">{assets.length} images</span>
      </div>

      <section className="grid gap-6 rounded-2xl border border-border bg-surface p-5 shadow-sm lg:grid-cols-[minmax(0,1fr)_1.1fr] lg:p-6">
        <form onSubmit={handleUpload} className="space-y-4">
          <div><h2 className="text-lg font-bold text-foreground">Upload an image</h2><p className="mt-1 text-xs leading-5 text-muted">JPEG, PNG, WebP or AVIF · up to 5 MB</p></div>
          <label className="block text-xs font-semibold text-foreground">Image file<input id="media-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={handleFileChange} className="mt-2 block w-full rounded-xl border border-border bg-background p-2.5 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary-light file:px-3 file:py-2 file:text-xs file:font-semibold file:text-action-deep" /></label>
          {file && <p className="-mt-2 truncate text-xs text-muted">Selected: {file.name}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-foreground">Category<select value={category} onChange={(event) => setCategory(event.target.value as MediaCategory)} className="mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm font-normal">{categories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
            <label className="text-xs font-semibold text-foreground">Title<input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={160} placeholder="Image title" className="mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm font-normal placeholder:text-muted" /></label>
          </div>
          <label className="block text-xs font-semibold text-foreground">Alt text<input value={altText} onChange={(event) => setAltText(event.target.value)} maxLength={250} placeholder="Describe the image for accessibility" className="mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm font-normal placeholder:text-muted" /></label>
          <button type="submit" disabled={uploading || !file} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-action-deep to-action-blue px-5 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"><Upload size={16} />{uploading ? "Uploading…" : "Upload to library"}</button>
          <p className="text-xs leading-5 text-muted">Facility images appear in the homepage and Facilities page galleries. The newest images in this category are shown automatically.</p>
        </form>
        <div className="hidden min-h-[280px] place-items-center rounded-xl border border-dashed border-border bg-background p-8 text-center lg:grid"><div><span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary-light text-action-blue"><ImagePlus size={25} /></span><h3 className="mt-4 text-sm font-bold text-foreground">Keep your website visuals together</h3><p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-muted">Upload approved images once, then copy their Cloudinary URL into the relevant page content when needed.</p></div></div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-bold text-foreground">Uploaded images</h2><p className="mt-1 text-xs text-muted">Select a category or search by title and filename.</p></div><label className="relative block sm:w-72"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search images" className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm" /></label></div>
        <div className="flex gap-2 overflow-x-auto pb-1">{[{ value: "ALL", label: "All images" }, ...categories].map((item) => <button key={item.value} type="button" onClick={() => setFilter(item.value as MediaCategory | "ALL")} className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${filter === item.value ? "border-action-deep bg-action-deep text-white" : "border-border bg-surface text-foreground hover:bg-primary-light"}`}>{item.label}</button>)}</div>
        {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="h-64 animate-pulse rounded-2xl bg-surface-secondary" />)}</div> : visibleAssets.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visibleAssets.map((asset) => <article key={asset.id} className="overflow-hidden rounded-2xl border border-border bg-surface"><div className="relative aspect-[1.45] bg-surface-secondary"><Image src={asset.url} alt={asset.altText || asset.title} fill unoptimized sizes="(max-width: 640px) 95vw, (max-width: 1280px) 45vw, 30vw" className="object-cover" /></div><div className="space-y-3 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="truncate text-sm font-bold text-foreground">{asset.title}</h3><p className="mt-1 truncate text-xs text-muted">{asset.originalName}</p></div><span className="shrink-0 rounded-full bg-primary-light px-2.5 py-1 text-[10px] font-bold text-action-deep">{categories.find((item) => item.value === asset.category)?.label ?? asset.category}</span></div><div className="flex items-center justify-between gap-3 border-t border-border pt-3"><span className="text-[11px] text-muted">{(asset.sizeBytes / (1024 * 1024)).toFixed(2)} MB</span><button type="button" onClick={() => void copyUrl(asset.url)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-action-deep transition hover:bg-primary-light"><Copy size={14} />Copy URL</button></div></div></article>)}</div> : <div className="rounded-2xl border border-dashed border-border bg-surface p-12 text-center"><ImagePlus size={28} className="mx-auto text-muted" /><p className="mt-3 text-sm font-semibold text-foreground">No images found</p><p className="mt-1 text-xs text-muted">Upload an image or change the current filter.</p></div>}
      </section>
    </div>
  );
}
