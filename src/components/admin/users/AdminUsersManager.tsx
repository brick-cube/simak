"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type User = { id: number; name: string; email: string; role: "ADMIN" | "EDITOR"; isActive: boolean; lastLoginAt: string | null; createdAt: string };
type Values = { name: string; email: string; password: string; role: "ADMIN" | "EDITOR"; isActive: boolean };
const empty: Values = { name: "", email: "", password: "", role: "EDITOR", isActive: true };
const input = "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary";

export default function AdminUsersManager({ currentAdminId }: { currentAdminId: number }) {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<Values>(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const load = useCallback(async () => {
    try { const response = await fetch("/api/admin/users"); const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not load administrator accounts."); setUsers(data.users); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not load administrator accounts."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  function startEdit(user: User) { setEditingId(user.id); setForm({ name: user.name, email: user.email, password: "", role: user.role, isActive: user.isActive }); }
  function reset() { setEditingId(null); setForm(empty); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, ...(editingId && !form.password ? { password: undefined } : {}) };
      const response = await fetch(editingId ? `/api/admin/users/${editingId}` : "/api/admin/users", { method: editingId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error ?? "Could not save account.");
      toast.success(editingId ? "Account updated." : "Account created."); reset(); await load();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not save account."); }
    finally { setSaving(false); }
  }
  return <div className="space-y-6"><div><p className="text-sm font-semibold text-primary">ADMINISTRATION</p><h1 className="mt-1 text-3xl font-bold">Admin users</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted">Create administrator and editor accounts, manage access, and reset passwords. Accounts are never deleted from this page.</p></div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]"><section className="overflow-hidden rounded-xl border border-border bg-surface"><div className="flex justify-between border-b border-border px-5 py-4"><h2 className="font-semibold">Accounts</h2><span className="text-sm text-muted">{users.length} total</span></div>{loading ? <p className="p-8 text-center text-sm text-muted">Loading users…</p> : users.length === 0 ? <p className="p-8 text-center text-sm text-muted">No admin accounts found.</p> : <div className="divide-y divide-border">{users.map((user) => <article key={user.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:px-5"><div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary">{user.name.charAt(0).toUpperCase()}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{user.name}</h3><span className="rounded-full bg-primary-light px-2.5 py-1 text-[11px] font-semibold text-primary">{user.role}</span><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${user.isActive ? "bg-success/10 text-success" : "bg-muted-background text-muted"}`}>{user.isActive ? "Active" : "Inactive"}</span>{user.id === currentAdminId && <span className="text-xs text-muted">You</span>}</div><p className="mt-1 truncate text-sm text-muted">{user.email}</p><p className="mt-1 text-xs text-muted">Last login: {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : "Never"}</p></div><button type="button" onClick={() => startEdit(user)} className="w-fit rounded-lg border border-border px-3 py-2 text-sm font-medium hover:border-primary">Edit</button></article>)}</div>}</section>
      <form onSubmit={save} className="h-fit space-y-4 rounded-xl border border-border bg-surface p-5"><div><h2 className="font-semibold">{editingId ? "Edit account" : "Create account"}</h2><p className="mt-1 text-xs text-muted">{editingId ? "Leave the password empty to keep the current password." : "New passwords must be at least 12 characters."}</p></div><label className="grid gap-1.5 text-sm font-medium">Name<input required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={input} /></label><label className="grid gap-1.5 text-sm font-medium">Email<input required type="email" maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className={input} /></label><label className="grid gap-1.5 text-sm font-medium">{editingId ? "New password (optional)" : "Password"}<input required={!editingId} type="password" minLength={12} maxLength={72} autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className={input} /></label><label className="grid gap-1.5 text-sm font-medium">Role<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as Values["role"] })} className={input}><option value="EDITOR">Editor</option><option value="ADMIN">Administrator</option></select><span className="text-xs font-normal text-muted">Administrators can manage accounts and delete content. Editors can manage content.</span></label><label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} />Account active</label><div className="flex gap-2"><button disabled={saving} className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Saving…" : editingId ? "Save changes" : "Create account"}</button>{editingId && <button type="button" onClick={reset} className="rounded-lg border border-border px-4 py-2.5 text-sm">Cancel</button>}</div></form>
    </div></div>;
}
