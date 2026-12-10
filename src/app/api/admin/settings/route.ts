import { getApiAdmin } from "@/lib/auth/api";
import { siteSettingFields, siteSettingKeys, siteSettingGroups, type SiteSettingKey } from "@/lib/site-settings";
import { db } from "@/prisma/db";
import { z } from "zod";

const settingsShape = siteSettingFields.reduce<Record<SiteSettingKey, z.ZodType<string>>>((shape, field) => {
  if (field.type === "email") {
    shape[field.key] = z.string().trim().max(254).refine((value) => value === "" || z.email().safeParse(value).success, "Enter a valid email address.");
  } else if (field.type === "url") {
    shape[field.key] = z.string().trim().max(2048).refine((value) => {
      if (!value) return true;
      try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; }
    }, "Enter a valid HTTP or HTTPS URL.");
  } else {
    shape[field.key] = z.string().trim().max(2000);
  }
  return shape;
}, {} as Record<SiteSettingKey, z.ZodType<string>>);
const settingsSchema = z.object(settingsShape).strict();

export async function GET() {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  const settings = await db.orm.public.SiteSetting.all();
  const values = Object.fromEntries(siteSettingFields.map((field) => [field.key, field.defaultValue]));
  for (const setting of settings) {
    if (siteSettingKeys.includes(setting.key as SiteSettingKey)) values[setting.key as SiteSettingKey] = setting.value;
  }
  return Response.json({ groups: siteSettingGroups, values, role: auth.admin?.role ?? "EDITOR" });
}

export async function PUT(request: Request) {
  const auth = await getApiAdmin();
  if (auth.response) return auth.response;
  if (auth.admin?.role !== "ADMIN") return Response.json({ error: "Only administrators can change site settings." }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return Response.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid site settings." }, { status: 400 });
  const values = parsed.data as Record<SiteSettingKey, string>;
  try {
    await db.transaction(async (tx) => {
      for (const field of siteSettingFields) {
        const current = await tx.orm.public.SiteSetting.where({ key: field.key }).first();
        const value = values[field.key];
        const group = siteSettingGroups.find((item) => item.fields.some((entry) => entry.key === field.key))?.name.toLowerCase().replaceAll(" ", "-") ?? "general";
        if (current) await tx.orm.public.SiteSetting.where({ id: current.id }).update({ value, group });
        else await tx.orm.public.SiteSetting.create({ key: field.key, value, description: field.label, group });
      }
    });
    return Response.json({ success: true });
  } catch { return Response.json({ error: "Could not save site settings." }, { status: 409 }); }
}
