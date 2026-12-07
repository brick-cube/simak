import { notFound } from "next/navigation";
import HighlightEditor from "@/components/admin/content/HighlightEditor";

export default async function EditHighlightPage({ params }: PageProps<"/admin/highlights/[id]/edit">) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  return <HighlightEditor highlightId={id} />;
}
