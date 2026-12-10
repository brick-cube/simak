"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type Enquiry = { id: number; name: string; email: string; phone: string | null; company: string | null; subject: string | null; message: string; status: "NEW" | "IN_PROGRESS" | "RESOLVED" | "SPAM"; adminNotes: string | null; createdAt: string; updatedAt: string };
const statusLabels: Record<Enquiry["status"], string> = { NEW: "New", IN_PROGRESS: "In progress", RESOLVED: "Resolved", SPAM: "Spam" };
const statusTone: Record<Enquiry["status"], string> = { NEW: "bg-primary-light text-primary", IN_PROGRESS: "bg-warning/10 text-warning", RESOLVED: "bg-success/10 text-success", SPAM: "bg-muted-background text-muted" };

function dateLabel(value: string) { return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(value)); }

export default function EnquiriesManager() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const selected = items.find((item) => item.id === selectedId) ?? null;
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(); if (status) params.set("status", status); if (query.trim()) params.set("q", query.trim());
      const response = await fetch(`/api/admin/enquiries?${params}`); const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load enquiries.");
      setItems(data.enquiries);
      setSelectedId((current) => data.enquiries.some((item: Enquiry) => item.id === current) ? current : data.enquiries[0]?.id ?? null);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load enquiries."); }
    finally { setLoading(false); }
  }, [status, query]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { setNotes(selected?.adminNotes ?? ""); }, [selectedId, selected?.adminNotes]);

  async function updateEnquiry(values: { status?: Enquiry["status"]; adminNotes?: string | null }) {
    if (!selected) return;
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/enquiries/${selected.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not update enquiry.");
      setItems((current) => current.map((item) => item.id === selected.id ? data.enquiry : item));
      toast.success(values.adminNotes !== undefined ? "Admin note saved." : "Enquiry status updated.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not update enquiry."); }
    finally { setSaving(false); }
  }

  const newCount = items.filter((item) => item.status === "NEW").length;
  return <div className="space-y-6">
    <div><p className="text-sm font-semibold text-primary">COMMUNICATION</p><h1 className="mt-1 text-3xl font-bold">Enquiries</h1><p className="mt-2 text-sm text-muted">Review contact form messages, update their status, and keep internal notes.</p></div>
    <div className="grid gap-4 sm:grid-cols-3"><SummaryCard label="Showing" count={items.length} /><SummaryCard label="New" count={newCount} /><SummaryCard label="Resolved" count={items.filter((item) => item.status === "RESOLVED").length} /></div>
    <div className="grid min-h-[560px] gap-5 xl:grid-cols-[minmax(320px,0.9fr)_minmax(0,1.4fr)]">
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="space-y-3 border-b border-border p-4"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name, email or message…" className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary" /><select value={status} onChange={(event) => setStatus(event.target.value)} className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm"><option value="">All statuses</option><option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option><option value="SPAM">Spam</option></select></div>
        <div className="max-h-[650px] overflow-y-auto divide-y divide-border">{loading ? <p className="p-8 text-center text-sm text-muted">Loading enquiries…</p> : items.length === 0 ? <div className="p-8 text-center"><p className="font-semibold">No enquiries found</p><p className="mt-1 text-sm text-muted">New messages will appear here.</p></div> : items.map((item) => <button type="button" key={item.id} onClick={() => setSelectedId(item.id)} className={`w-full border-l-2 p-4 text-left transition hover:bg-surface-secondary ${selectedId === item.id ? "border-primary bg-primary-light/50" : "border-transparent"}`}><span className="flex items-start justify-between gap-2"><span className="min-w-0"><span className="block truncate text-sm font-semibold">{item.name}</span><span className="mt-1 block truncate text-xs text-muted">{item.subject || item.email}</span></span><span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${statusTone[item.status]}`}>{statusLabels[item.status]}</span></span><span className="mt-2 block line-clamp-2 text-xs leading-5 text-muted">{item.message}</span><span className="mt-2 block text-[11px] text-muted">{dateLabel(item.createdAt)}</span></button>)}</div>
      </section>
      <section className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">{!selected ? <div className="flex h-full min-h-64 flex-col items-center justify-center text-center"><p className="font-semibold">Select an enquiry</p><p className="mt-1 text-sm text-muted">Choose a message from the list to read and manage it.</p></div> : <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone[selected.status]}`}>{statusLabels[selected.status]}</span><h2 className="mt-3 text-xl font-bold">{selected.subject || "Website enquiry"}</h2><p className="mt-1 text-sm text-muted">Received {dateLabel(selected.createdAt)}</p></div><label className="grid gap-1.5 text-xs font-semibold text-muted">STATUS<select disabled={saving} value={selected.status} onChange={(event) => void updateEnquiry({ status: event.target.value as Enquiry["status"] })} className="rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground"><option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option><option value="SPAM">Spam</option></select></label></div>
        <div className="grid gap-3 rounded-xl bg-surface-secondary p-4 sm:grid-cols-2"><ContactDetail label="Name" value={selected.name} /><ContactDetail label="Email" value={selected.email} href={`mailto:${selected.email}`} /><ContactDetail label="Phone" value={selected.phone || "—"} href={selected.phone ? `tel:${selected.phone}` : undefined} /><ContactDetail label="Company" value={selected.company || "—"} /></div>
        <div><h3 className="text-sm font-semibold">Message</h3><p className="mt-2 whitespace-pre-wrap rounded-xl border border-border p-4 text-sm leading-6">{selected.message}</p></div>
        <div className="space-y-2"><label htmlFor="admin-notes" className="text-sm font-semibold">Internal notes</label><textarea id="admin-notes" rows={5} maxLength={5000} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add follow-up details for the team…" className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary" /><button type="button" disabled={saving || notes === (selected.adminNotes ?? "")} onClick={() => void updateEnquiry({ adminNotes: notes || null })} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Saving…" : "Save note"}</button></div>
      </div>}</section>
    </div>
  </div>;
}

function SummaryCard({ label, count }: { label: string; count: number }) { return <div className="rounded-xl border border-border bg-surface px-4 py-3"><p className="text-xs font-medium text-muted">{label}</p><p className="mt-1 text-2xl font-bold">{count}</p></div>; }
function ContactDetail({ label, value, href }: { label: string; value: string; href?: string }) { return <div><p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</p>{href ? <a href={href} className="mt-1 block truncate text-sm font-medium text-primary hover:underline">{value}</a> : <p className="mt-1 truncate text-sm font-medium">{value}</p>}</div>; }
