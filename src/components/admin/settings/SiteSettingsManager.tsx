"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { siteSettingGroups, type SiteSettingKey } from "@/lib/site-settings";

type SettingsValues = Record<SiteSettingKey, string>;
const input = "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary";

export default function SiteSettingsManager() {
  const [values, setValues] = useState<SettingsValues>({} as SettingsValues);
  const [initial, setInitial] = useState<SettingsValues>({} as SettingsValues);
  const [role, setRole] = useState<"ADMIN" | "EDITOR">("EDITOR");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const canEdit = role === "ADMIN";
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/settings"); const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load site settings.");
      setValues(data.values); setInitial(data.values); setRole(data.role);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load site settings."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  function update(key: SiteSettingKey, value: string) { setValues((current) => ({ ...current, [key]: value })); }
  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not save site settings.");
      setInitial(values); toast.success("Site settings saved.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save site settings."); }
    finally { setSaving(false); }
  }
  if (loading) return <p className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-muted">Loading site settings…</p>;
  return <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-sm font-semibold text-primary">CONFIGURATION</p><h1 className="mt-1 text-3xl font-bold">Site settings</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Manage homepage figures, company details, enquiry routing, social links, and default SEO content.</p></div><div className="flex gap-2"><button type="button" disabled={!dirty || !canEdit || saving} onClick={() => setValues(initial)} className="rounded-lg border border-border px-4 py-2.5 text-sm font-semibold disabled:opacity-50">Discard</button><button type="button" disabled={!dirty || !canEdit || saving} onClick={() => void save()} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Saving…" : "Save settings"}</button></div></div>
    {!canEdit && <div className="rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">You can view these settings, but only an administrator can change them.</div>}
    <div className="grid gap-5 xl:grid-cols-2">{siteSettingGroups.map((group) => <section key={group.name} className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6"><div><h2 className="font-semibold">{group.name}</h2><p className="mt-1 text-sm leading-5 text-muted">{group.description}</p></div>{group.fields.map((field) => <label key={field.key} className="grid gap-1.5 text-sm font-medium">{field.label}{field.type === "textarea" ? <textarea rows={4} maxLength={2000} disabled={!canEdit} value={values[field.key] ?? ""} onChange={(event) => update(field.key, event.target.value)} className={`${input} disabled:bg-muted-background`} /> : <input type={field.type} maxLength={field.type === "url" ? 2048 : 254} disabled={!canEdit} value={values[field.key] ?? ""} onChange={(event) => update(field.key, event.target.value)} className={`${input} disabled:bg-muted-background`} />}</label>)}</section>)}</div>
    <p className="text-xs leading-5 text-muted">These values are stored for the public site to consume. Each page can still override its own SEO title and description.</p>
  </div>;
}
