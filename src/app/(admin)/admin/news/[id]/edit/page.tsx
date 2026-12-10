import { notFound } from "next/navigation";
import NewsEditor from "@/components/admin/news/NewsEditor";

export default async function EditNewsArticlePage({ params }: PageProps<"/admin/news/[id]/edit">) {
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  return <NewsEditor articleId={id} />;
}
