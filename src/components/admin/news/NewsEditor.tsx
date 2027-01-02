"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import TinyMceEditor from "@/components/admin/news/TinyMceEditor";
import { uploadNewsImage } from "@/lib/upload-news-image";

type Attachment = { title: string; url: string };
type Values = { title: string; slug: string; excerpt: string; content: string; coverImageUrl: string; coverImageAlt: string; authorName: string; status: "DRAFT" | "PUBLISHED" | "ARCHIVED"; publishedAt: string; seoTitle: string; seoDescription: string; attachments: Attachment[] };
const empty: Values = { title: "", slug: "", excerpt: "", content: "", coverImageUrl: "", coverImageAlt: "", authorName: "", status: "DRAFT", publishedAt: "", seoTitle: "", seoDescription: "", attachments: [] };
const input = "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary";
function toLocalDateTime(value: string | null): string { if (!value) return ""; const date = new Date(value); return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); }
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="grid gap-1.5 text-sm font-medium">{label}{children}</label>; }

export default function NewsEditor({ articleId }: { articleId?: number }) {
  const router = useRouter(); const [form, setForm] = useState<Values>(empty); const [loading, setLoading] = useState(Boolean(articleId)); const [saving, setSaving] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState("");
  const coverInputRef = useRef<HTMLInputElement>(null);
  const uploadedCover = useRef<{ file: File; url: string } | null>(null);
  useEffect(() => {
    if (!coverFile) { setCoverPreview(""); return; }
    const preview = URL.createObjectURL(coverFile);
    setCoverPreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [coverFile]);
  useEffect(() => {
    if (!articleId) return;
    let active = true;
    void (async () => { try {
      const response = await fetch(`/api/admin/news/${articleId}`); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not load article.");
      const article = data.article;
      if (active) setForm({ title: article.title, slug: article.slug, excerpt: article.excerpt ?? "", content: article.content, coverImageUrl: article.coverImageUrl ?? "", coverImageAlt: article.coverImageAlt ?? "", authorName: article.authorName ?? "", status: article.status, publishedAt: toLocalDateTime(article.publishedAt), seoTitle: article.seoTitle ?? "", seoDescription: article.seoDescription ?? "", attachments: article.attachments.map((item: Attachment) => ({ title: item.title, url: item.url })) });
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load article."); }
    finally { if (active) setLoading(false); } })();
    return () => { active = false; };
  }, [articleId]);
  function update<K extends keyof Values>(key: K, value: Values[K]) { setForm((current) => ({ ...current, [key]: value })); }
  function updateTitle(title: string) { setForm((current) => ({ ...current, title, ...(articleId ? {} : { slug: title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") }) })); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true);
    try {
      let coverUrl = form.coverImageUrl;
      if (coverFile) {
        if (uploadedCover.current?.file !== coverFile) {
          const url = await uploadNewsImage(coverFile, "cover", coverFile.name);
          uploadedCover.current = { file: coverFile, url };
        }
        coverUrl = uploadedCover.current.url;
      }
      const payload = { ...form, excerpt: form.excerpt || null, coverImageUrl: coverUrl || null, coverImageAlt: form.coverImageAlt || null, authorName: form.authorName || null, seoTitle: form.seoTitle || null, seoDescription: form.seoDescription || null, publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : null, attachments: form.attachments.filter((item) => item.title.trim() && item.url.trim()) };
      const formData = new FormData();
      formData.set("article", JSON.stringify(payload));
      const response = await fetch(articleId ? `/api/admin/news/${articleId}` : "/api/admin/news", { method: articleId ? "PUT" : "POST", body: formData });
      const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not save article.");
      toast.success(articleId ? "Article updated." : "Article created."); router.push("/admin/news"); router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save article."); }
    finally { setSaving(false); }
  }
  if (loading) return <p className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted">Loading article…</p>;
  return <form onSubmit={save} className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><Link href="/admin/news" className="text-sm font-medium text-primary">← News & Media</Link><h1 className="mt-3 text-3xl font-bold">{articleId ? "Edit article" : "New article"}</h1><p className="mt-2 text-sm text-muted">Write an article, add a cover image and attach downloadable files.</p></div><button disabled={saving} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Saving…" : "Save article"}</button></div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]"><div className="space-y-6"><section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">Article content</h2><Field label="Title"><input required maxLength={180} value={form.title} onChange={(event) => updateTitle(event.target.value)} className={input} /></Field><Field label="URL slug"><input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={120} value={form.slug} onChange={(event) => update("slug", event.target.value)} className={input} /></Field><Field label="Excerpt"><textarea rows={3} maxLength={1000} value={form.excerpt} onChange={(event) => update("excerpt", event.target.value)} className={input} /></Field><div className="grid gap-2"><label className="text-sm font-medium">Article body</label><TinyMceEditor value={form.content} onChange={(content) => update("content", content)} /><span className="text-xs text-muted">Format article text with headings, lists, links and tables.</span></div></section>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-5"><div><h2 className="font-semibold">Cover image</h2><p className="mt-1 text-xs text-muted">Images upload to Cloudinary when you save this article. JPEG, PNG, WebP or AVIF, up to 5 MB.</p></div><label className="grid gap-1.5 text-sm font-medium">Choose image file<input ref={coverInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => setCoverFile(event.target.files?.[0] ?? null)} className="block w-full text-sm text-muted file:mr-4 file:rounded-lg file:border-0 file:bg-primary-light file:px-3 file:py-2 file:text-sm file:font-semibold file:text-primary" /></label>{(coverPreview || form.coverImageUrl) && <div className="flex flex-wrap items-start gap-3"><img src={coverPreview || form.coverImageUrl} alt={form.coverImageAlt} className="max-h-56 max-w-full rounded-lg border border-border object-contain" />{coverFile && <button type="button" onClick={() => { setCoverFile(null); if (coverInputRef.current) coverInputRef.current.value = ""; }} className="rounded-lg border border-border px-3 py-2 text-sm">{form.coverImageUrl ? "Use current image" : "Remove selected image"}</button>}</div>}<Field label="Image alt text"><input maxLength={255} value={form.coverImageAlt} onChange={(event) => update("coverImageAlt", event.target.value)} className={input} /></Field></section>
    <section className="space-y-4 rounded-xl border border-border bg-surface p-5"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Attachments</h2><p className="mt-1 text-xs text-muted">Add public URLs for approved downloads and documents.</p></div><button type="button" onClick={() => update("attachments", [...form.attachments, { title: "", url: "" }])} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:border-primary">Add attachment</button></div>{form.attachments.length === 0 ? <p className="rounded-lg bg-surface-secondary p-4 text-sm text-muted">No attachments added.</p> : form.attachments.map((attachment, index) => <div key={index} className="grid gap-3 rounded-lg border border-border p-3"><div className="flex items-center justify-between"><span className="text-sm font-medium">Attachment {index + 1}</span><button type="button" onClick={() => update("attachments", form.attachments.filter((_, i) => i !== index))} className="text-sm text-danger">Remove</button></div><input aria-label="Attachment title" required placeholder="Download title" maxLength={180} value={attachment.title} onChange={(event) => update("attachments", form.attachments.map((item, i) => i === index ? { ...item, title: event.target.value } : item))} className={input} /><input aria-label="Attachment URL" required type="url" placeholder="https://…" value={attachment.url} onChange={(event) => update("attachments", form.attachments.map((item, i) => i === index ? { ...item, url: event.target.value } : item))} className={input} /></div>)}</section></div>
    <aside className="space-y-6"><section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">Publishing</h2><Field label="Status"><select value={form.status} onChange={(event) => update("status", event.target.value as Values["status"])} className={input}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></Field><Field label="Publish date"><input type="datetime-local" value={form.publishedAt} onChange={(event) => update("publishedAt", event.target.value)} className={input} /><span className="text-xs text-muted">If left blank, the current time is used when publishing.</span></Field><Field label="Author"><input maxLength={120} value={form.authorName} onChange={(event) => update("authorName", event.target.value)} className={input} /></Field></section><section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">SEO</h2><Field label="SEO title"><input maxLength={180} value={form.seoTitle} onChange={(event) => update("seoTitle", event.target.value)} className={input} /></Field><Field label="SEO description"><textarea rows={5} maxLength={500} value={form.seoDescription} onChange={(event) => update("seoDescription", event.target.value)} className={input} /></Field></section></aside></div>
  </form>;
}
