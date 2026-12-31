"use client";

import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Values = { title: string; imageUrl: string; imageAlt: string; ctaLabel: string; ctaUrl: string; status: "DRAFT" | "PUBLISHED" | "ARCHIVED"; sortOrder: number; startsAt: string; endsAt: string };
type ExistingHighlight = Omit<Values, "startsAt" | "endsAt"> & { startsAt: string | null; endsAt: string | null };
const empty: Values = { title: "", imageUrl: "", imageAlt: "", ctaLabel: "", ctaUrl: "", status: "DRAFT", sortOrder: 0, startsAt: "", endsAt: "" };
const input = "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary";
function toLocalDateTime(value: string | null): string { if (!value) return ""; const date = new Date(value); return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); }
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="grid gap-1.5 text-sm font-medium">{label}{children}</label>; }

export default function HighlightEditor({ highlightId }: { highlightId?: number }) {
  const router = useRouter();
  const [form, setForm] = useState<Values>(empty);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(highlightId));
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!bannerFile) { setPreviewUrl(null); return; }
    const url = URL.createObjectURL(bannerFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [bannerFile]);
  useEffect(() => {
    if (!highlightId) return;
    let active = true;
    void (async () => {
      try {
        const response = await fetch(`/api/admin/highlights/${highlightId}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Could not load highlight.");
        const item = data.highlight as ExistingHighlight;
        if (active) setForm({ title: item.title, imageUrl: item.imageUrl ?? "", imageAlt: item.imageAlt ?? "", ctaLabel: item.ctaLabel ?? "", ctaUrl: item.ctaUrl ?? "", status: item.status, sortOrder: item.sortOrder, startsAt: toLocalDateTime(item.startsAt), endsAt: toLocalDateTime(item.endsAt) });
      } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load highlight."); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [highlightId]);
  function update<K extends keyof Values>(key: K, value: Values[K]) { setForm((current) => ({ ...current, [key]: value })); }
  function chooseFile(event: ChangeEvent<HTMLInputElement>) { setBannerFile(event.target.files?.[0] ?? null); }
  async function uploadBanner(file: File): Promise<string> {
    const data = new FormData();
    data.set("file", file);
    data.set("category", "BANNER");
    data.set("title", form.title.trim() || file.name);
    data.set("altText", form.imageAlt);
    const response = await fetch("/api/admin/media", { method: "POST", body: data });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? "Could not upload the banner image.");
    return result.asset.url as string;
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (Boolean(form.ctaLabel.trim()) !== Boolean(form.ctaUrl.trim())) { toast.error("Add both the call to action label and destination, or leave both empty."); return; }
    setSaving(true);
    try {
      const imageUrl = bannerFile ? await uploadBanner(bannerFile) : form.imageUrl;
      if (!imageUrl) { toast.error("Choose a banner image before saving."); setSaving(false); return; }
      const payload = { ...form, imageUrl, startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null, endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null, description: null, eyebrow: null, productId: null, newsArticleId: null };
      const response = await fetch(highlightId ? `/api/admin/highlights/${highlightId}` : "/api/admin/highlights", { method: highlightId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save banner.");
      toast.success(highlightId ? "Homepage banner updated." : "Homepage banner created.");
      router.push("/admin/highlights");
      router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save banner."); }
    finally { setSaving(false); }
  }
  if (loading) return <p className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted">Loading banner…</p>;
  return <form onSubmit={save} className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><Link href="/admin/highlights" className="text-sm font-medium text-primary">← Homepage highlights</Link><h1 className="mt-3 text-3xl font-bold">{highlightId ? "Edit homepage banner" : "New homepage banner"}</h1><p className="mt-2 text-sm text-muted">Add a wide image banner and optionally link the whole banner to a destination.</p></div><button disabled={saving} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Saving…" : "Save banner"}</button></div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-6">
        <section className="space-y-4 rounded-xl border border-border bg-surface p-5"><div><h2 className="font-semibold">Banner image</h2><p className="mt-1 text-xs leading-5 text-muted">Use an image close to 2688 × 1152 px (7:3). Banners are displayed at 7:3 and cropped with cover when needed.</p></div><Field label="Internal title"><input required maxLength={180} value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="Summer product banner" className={input} /></Field><Field label="Banner image"><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={chooseFile} className={`${input} file:mr-3 file:rounded-md file:border-0 file:bg-primary-light file:px-3 file:py-2 file:text-xs file:font-semibold`} /><span className="text-xs font-normal text-muted">JPEG, PNG, WebP or AVIF, up to 5 MB. A newly selected image is uploaded to Cloudinary when you save.</span></Field>{(previewUrl || form.imageUrl) && <div className="relative aspect-[7/3] overflow-hidden rounded-xl bg-surface-secondary"><Image src={previewUrl || form.imageUrl} alt={form.imageAlt || form.title || "Homepage banner preview"} fill unoptimized sizes="(max-width: 1280px) 90vw, 65vw" className="object-cover" /></div>}<Field label="Image alt text"><input maxLength={255} value={form.imageAlt} onChange={(event) => update("imageAlt", event.target.value)} placeholder="Describe the banner image" className={input} /></Field></section>
        <section className="space-y-4 rounded-xl border border-border bg-surface p-5"><div><h2 className="font-semibold">Call to action</h2><p className="mt-1 text-sm leading-6 text-muted">The banner stays image-only. If you provide both fields, clicking the banner opens the destination. Put any promotional wording or button artwork directly in the image. Leave both fields empty for a non-clickable banner.</p></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Call to action label"><input maxLength={100} value={form.ctaLabel} onChange={(event) => update("ctaLabel", event.target.value)} placeholder="Explore our products" className={input} /></Field><Field label="Destination URL"><input maxLength={2048} value={form.ctaUrl} onChange={(event) => update("ctaUrl", event.target.value)} placeholder="/products or https://…" className={input} /></Field></div></section>
      </div>
      <aside><section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">Publishing</h2><Field label="Status"><select value={form.status} onChange={(event) => update("status", event.target.value as Values["status"])} className={input}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></Field><Field label="Order"><input type="number" min={0} max={10000} value={form.sortOrder} onChange={(event) => update("sortOrder", Number(event.target.value))} className={input} /></Field><Field label="Show from"><input type="datetime-local" value={form.startsAt} onChange={(event) => update("startsAt", event.target.value)} className={input} /></Field><Field label="Show until"><input type="datetime-local" value={form.endsAt} onChange={(event) => update("endsAt", event.target.value)} className={input} /></Field><p className="text-xs leading-5 text-muted">Optional schedule dates control when the banner appears on the homepage.</p></section></aside>
    </div>
  </form>;
}


