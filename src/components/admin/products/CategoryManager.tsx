"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type Category = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  preparations: string[];
  cuts: string[];
  sortOrder: number;
  isActive: boolean;
};

const fresh = {
  name: "",
  slug: "",
  description: "",
  imageUrl: "",
  preparationsText: "",
  cutsText: "",
  sortOrder: 0,
  isActive: true,
};
const field =
  "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-primary";
const splitValues = (value: string) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export default function CategoryManager({ role }: { role: "ADMIN" | "EDITOR" }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(fresh);
  const [editing, setEditing] = useState<number | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/product-categories");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load categories.");
      setCategories(data.categories);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }
    const preview = URL.createObjectURL(imageFile);
    setImagePreview(preview);
    return () => URL.revokeObjectURL(preview);
  }, [imageFile]);

  function startEdit(category: Category) {
    setEditing(category.id);
    setImageFile(null);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      imageUrl: category.imageUrl ?? "",
      preparationsText: (category.preparations ?? []).join(", "),
      cutsText: (category.cuts ?? []).join(", "),
      sortOrder: category.sortOrder,
      isActive: category.isActive,
    });
  }

  function changeName(name: string) {
    setForm((current) => ({
      ...current,
      name,
      ...(editing
        ? {}
        : {
            slug: name
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
          }),
    }));
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      const { preparationsText, cutsText, ...categoryData } = form;
      formData.set(
        "category",
        JSON.stringify({
          ...categoryData,
          description: form.description || null,
          imageUrl: form.imageUrl || null,
          preparations: splitValues(preparationsText),
          cuts: splitValues(cutsText),
        }),
      );
      if (imageFile) formData.set("image", imageFile);
      const response = await fetch(
        editing
          ? `/api/admin/product-categories/${editing}`
          : "/api/admin/product-categories",
        { method: editing ? "PATCH" : "POST", body: formData },
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not save category.");
      toast.success(editing ? "Category updated." : "Category created.");
      setEditing(null);
      setForm(fresh);
      setImageFile(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save category.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(category: Category) {
    if (!window.confirm(`Delete “${category.name}”?`)) return;
    const response = await fetch(`/api/admin/product-categories/${category.id}`, {
      method: "DELETE",
    });
    const data = await response.json();
    if (!response.ok) {
      toast.error(data.error ?? "Could not delete category.");
      return;
    }
    toast.success("Category deleted.");
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/products" className="text-sm font-medium text-primary">
          ← Products
        </Link>
        <p className="mt-3 text-sm font-semibold text-primary">PRODUCT CATALOG</p>
        <h1 className="mt-1 text-3xl font-bold">Categories</h1>
        <p className="mt-2 text-sm text-muted">
          Organise products into catalog categories and set their preparations and cuts.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-semibold">Product categories</h2>
          </div>
          {loading ? (
            <p className="p-8 text-center text-sm text-muted">Loading categories…</p>
          ) : categories.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted">
              No categories yet. Add one to start creating products.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {categories.map((category) => (
                <article
                  key={category.id}
                  className="flex flex-wrap items-center gap-3 px-5 py-4"
                >
                  {category.imageUrl ? (
                    <img
                      src={category.imageUrl}
                      alt=""
                      className="size-12 rounded-lg border border-border object-cover"
                    />
                  ) : (
                    <span className="size-12 rounded-lg bg-surface-secondary" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{category.name}</h3>
                      <span
                        className={`rounded-full px-2 py-1 text-[11px] font-semibold ${category.isActive ? "bg-success/10 text-success" : "bg-muted-background text-muted"}`}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted">/{category.slug}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startEdit(category)}
                    className="rounded-lg border border-border px-3 py-2 text-sm hover:border-primary"
                  >
                    Edit
                  </button>
                  {role === "ADMIN" && (
                    <button
                      type="button"
                      onClick={() => void remove(category)}
                      className="rounded-lg border border-border px-3 py-2 text-sm text-danger hover:border-danger"
                    >
                      Delete
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <form
          onSubmit={save}
          className="h-fit space-y-4 rounded-xl border border-border bg-surface p-5"
        >
          <h2 className="font-semibold">{editing ? "Edit category" : "Add category"}</h2>
          <label className="grid gap-1.5 text-sm font-medium">
            Name
            <input
              required
              maxLength={120}
              value={form.name}
              onChange={(event) => changeName(event.target.value)}
              className={field}
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Slug
            <input
              required
              pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
              maxLength={120}
              value={form.slug}
              onChange={(event) => setForm({ ...form, slug: event.target.value })}
              className={field}
            />
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Description
            <textarea
              rows={3}
              maxLength={2000}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className={field}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium">
              Available preparations
              <textarea
                rows={3}
                value={form.preparationsText}
                onChange={(event) => setForm({ ...form, preparationsText: event.target.value })}
                placeholder="Sunflower oil, Brine, Olive oil"
                className={field}
              />
              <span className="text-xs font-normal text-muted">
                Separate each preparation with a comma.
              </span>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Available cuts
              <textarea
                rows={3}
                value={form.cutsText}
                onChange={(event) => setForm({ ...form, cutsText: event.target.value })}
                placeholder="Solid, Chunks, Flakes"
                className={field}
              />
              <span className="text-xs font-normal text-muted">
                Separate each cut with a comma.
              </span>
            </label>
          </div>

          <div className="grid gap-2">
            <label className="grid gap-1.5 text-sm font-medium">
              Category image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
                className="block w-full text-sm text-muted file:mr-4 file:rounded-lg file:border-0 file:bg-primary-light file:px-3 file:py-2 file:text-sm file:font-semibold file:text-primary"
              />
            </label>
            <p className="text-xs text-muted">
              Upload JPEG, PNG, WebP or AVIF to Cloudinary, up to 5 MB.
            </p>
            {(imagePreview || form.imageUrl) && (
              <div className="flex items-start gap-3">
                <img
                  src={imagePreview || form.imageUrl}
                  alt=""
                  className="size-24 rounded-lg border border-border object-cover"
                />
                {imageFile && (
                  <button
                    type="button"
                    onClick={() => setImageFile(null)}
                    className="rounded-lg border border-border px-3 py-2 text-sm"
                  >
                    Use current image
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1.5 text-sm font-medium">
              Sort order
              <input
                type="number"
                min={0}
                max={10000}
                value={form.sortOrder}
                onChange={(event) =>
                  setForm({ ...form, sortOrder: Number(event.target.value) })
                }
                className={field}
              />
            </label>
            <label className="flex items-center gap-2 self-end pb-3 text-sm font-medium">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
              />
              Active
            </label>
          </div>

          <div className="flex gap-2">
            <button
              disabled={saving}
              className="rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              {saving ? "Saving…" : editing ? "Save changes" : "Create category"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(fresh);
                  setImageFile(null);
                }}
                className="rounded-lg border border-border px-4 py-2.5 text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
