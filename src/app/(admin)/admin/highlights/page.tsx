import HighlightManager from "@/components/admin/content/HighlightManager";
import { requireAdmin } from "@/lib/auth/guards";

export default async function HighlightsPage() {
  const admin = await requireAdmin();
  return <HighlightManager role={admin.role} />;
}
