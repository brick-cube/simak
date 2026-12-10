import NewsManager from "@/components/admin/news/NewsManager";
import { requireAdmin } from "@/lib/auth/guards";
import { io } from "next/cache";

export const instant = false;

export default async function NewsPage() {
  await io();
  const admin = await requireAdmin();
  return <NewsManager role={admin.role} />;
}
