import HighlightManager from "@/components/admin/content/HighlightManager";
import { requireAdmin } from "@/lib/auth/guards";
import { io } from "next/cache";

export const instant = false;

export default async function HighlightsPage() {
  await io();
  const admin = await requireAdmin();
  return <HighlightManager role={admin.role} />;
}
