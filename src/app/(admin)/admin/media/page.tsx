import { io } from "next/cache";
import { requireAdmin } from "@/lib/auth/guards";
import MediaLibrary from "@/components/admin/media/MediaLibrary";

export const instant = false;

export default async function MediaPage() {
  await io();
  await requireAdmin();
  return <MediaLibrary />;
}
