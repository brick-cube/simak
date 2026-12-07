import { notFound } from "next/navigation";
import { CorporatePageEditor } from "@/components/admin/content/CorporatePages";
import { corporateSlugs } from "@/lib/validations/content";

export default async function EditCorporatePage({ params }: PageProps<"/admin/pages/[slug]/edit">) {
  const { slug } = await params;
  if (!(corporateSlugs as readonly string[]).includes(slug)) notFound();
  return <CorporatePageEditor slug={slug} />;
}
