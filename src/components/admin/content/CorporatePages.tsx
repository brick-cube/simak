"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type PageItem = { slug: string; title: string; status: string; updatedAt: string | null; sectionCount: number };
export function CorporatePageList() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    try { const response = await fetch("/api/admin/pages"); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not load pages."); setPages(data.pages); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not load pages."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  return <div className="space-y-6"><div><p className="text-sm font-semibold text-primary">WEBSITE CONTENT</p><h1 className="mt-1 text-3xl font-bold">Corporate pages</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Page layouts stay in the website code. Each page exposes only its approved editable content and SEO fields.</p></div><section className="overflow-hidden rounded-xl border border-border bg-surface"><div className="border-b border-border px-5 py-4"><h2 className="font-semibold">Nine corporate pages</h2></div>{loading ? <p className="p-8 text-center text-sm text-muted">Loading pages…</p> : <div className="divide-y divide-border">{pages.map((page, index) => <article key={page.slug} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-5"><span className="text-sm font-bold text-primary">{String(index + 1).padStart(2, "0")}</span><div className="min-w-0 flex-1"><h3 className="font-semibold">{page.title}</h3><p className="mt-1 text-sm text-muted">{page.sectionCount ? `${page.sectionCount} editable content section${page.sectionCount === 1 ? "" : "s"}` : "Page information and SEO only"}{page.updatedAt ? ` · Updated ${new Date(page.updatedAt).toLocaleDateString()}` : " · Not edited yet"}</p></div><Link href={`/admin/pages/${page.slug}/edit`} className="w-fit rounded-lg border border-border px-3 py-2 text-sm font-medium hover:border-primary">Edit content</Link></article>)}</div>}</section></div>;
}

type Section = { sectionKey: string; label: string; heading: string; subheading: string; body: string; imageUrl: string; imageAlt: string };
type PageContent = { slug: string; title: string; navigationLabel: string; excerpt: string; seoTitle: string; seoDescription: string; ogImageUrl: string; sections: Section[] };
const input = "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary";
function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="grid gap-1.5 text-sm font-medium">{label}{children}</label>; }

export function CorporatePageEditor({ slug }: { slug: string }) {
  const [page, setPage] = useState<PageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    try { const response = await fetch(`/api/admin/pages/${slug}`); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not load page."); setPage(data.page); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not load page."); }
    finally { setLoading(false); }
  }, [slug]);
  useEffect(() => { void load(); }, [load]);
  function change<K extends keyof Omit<PageContent, "sections" | "slug">>(key: K, value: PageContent[K]) { setPage((current) => current ? { ...current, [key]: value } : current); }
  function changeSection(index: number, key: keyof Section, value: string) { setPage((current) => current ? { ...current, sections: current.sections.map((section, currentIndex) => currentIndex === index ? { ...section, [key]: value } : section) } : current); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!page) return; setSaving(true);
    try { const response = await fetch(`/api/admin/pages/${slug}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(page) }); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not save page."); toast.success("Page content saved."); await load(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not save page."); }
    finally { setSaving(false); }
  }
  if (loading) return <p className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted">Loading page…</p>;
  if (!page) return <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted">This corporate page could not be loaded.</div>;
  return <form onSubmit={save} className="space-y-6"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><Link href="/admin/pages" className="text-sm font-medium text-primary">← Corporate pages</Link><h1 className="mt-3 text-3xl font-bold">{page.title}</h1><p className="mt-2 text-sm text-muted">{page.slug === "facilities-capabilities" ? "Edit the page header and SEO. Facility images are managed in the Media Library, and the statistics use Site Settings." : "Edit page information and the approved content sections for this page. Layout and section order are fixed in the website."}</p></div><button disabled={saving} className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Saving…" : "Save page"}</button></div>
    {page.slug !== "home" && (<section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">Page information</h2><div className="grid gap-4 sm:grid-cols-2"><Field label="Page title"><input required maxLength={180} value={page.title} onChange={(event) => change("title", event.target.value)} className={input} /></Field><Field label="Navigation label"><input maxLength={100} value={page.navigationLabel} onChange={(event) => change("navigationLabel", event.target.value)} className={input} /></Field></div><Field label="Page introduction / excerpt"><textarea rows={3} maxLength={2000} value={page.excerpt} onChange={(event) => change("excerpt", event.target.value)} className={input} /></Field></section>)}
    {page.sections.map((section, index) => <section key={section.sectionKey} className="space-y-4 rounded-xl border border-border bg-surface p-5"><div><p className="text-xs font-bold uppercase tracking-wide text-primary">Predefined section {index + 1}</p><h2 className="mt-1 font-semibold">{section.label}</h2></div><div className="grid gap-4 sm:grid-cols-2"><Field label="Heading"><input maxLength={180} value={section.heading} onChange={(event) => changeSection(index, "heading", event.target.value)} className={input} /></Field><Field label="Subheading"><input maxLength={240} value={section.subheading} onChange={(event) => changeSection(index, "subheading", event.target.value)} className={input} /></Field></div><Field label="Text"><textarea rows={5} maxLength={10000} value={section.body} onChange={(event) => changeSection(index, "body", event.target.value)} className={input} /></Field><div className="grid gap-4 sm:grid-cols-2"><Field label="Image URL"><input type="url" value={section.imageUrl} onChange={(event) => changeSection(index, "imageUrl", event.target.value)} className={input} /></Field><Field label="Image alt text"><input maxLength={255} value={section.imageAlt} onChange={(event) => changeSection(index, "imageAlt", event.target.value)} className={input} /></Field></div></section>)}
    <section className="space-y-4 rounded-xl border border-border bg-surface p-5"><h2 className="font-semibold">SEO</h2><div className="grid gap-4 sm:grid-cols-2"><Field label="SEO title"><input maxLength={180} value={page.seoTitle} onChange={(event) => change("seoTitle", event.target.value)} className={input} /></Field><Field label="Open Graph image URL"><input type="url" value={page.ogImageUrl} onChange={(event) => change("ogImageUrl", event.target.value)} className={input} /></Field></div><Field label="SEO description"><textarea rows={3} maxLength={500} value={page.seoDescription} onChange={(event) => change("seoDescription", event.target.value)} className={input} /></Field></section>
  </form>;
}

