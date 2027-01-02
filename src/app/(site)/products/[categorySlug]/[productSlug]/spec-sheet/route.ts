import { getPublicProductRanges } from "@/lib/site-products";

export async function GET(_request: Request, { params }: {
  params: Promise<{ categorySlug: string; productSlug: string }>;
}) {
  const { categorySlug, productSlug } = await params;
  const ranges = await getPublicProductRanges();
  const range = ranges.find((item) => item.slug === categorySlug);
  const product = range?.products.find((item) => item.slug === productSlug);
  if (!range || !product) return new Response("Product not found.", { status: 404 });
  const sheet = [
    "SIMAK — Product information", "", product.name, `Range: ${range.name}`, "",
    product.arabicName && `Arabic name: ${product.arabicName}`,
    product.species && `Species: ${product.species}`,
    product.packingMedium && `Packing medium: ${product.packingMedium}`,
    product.cut && `Cut: ${product.cut}`,
    product.netWeight && `Net weight: ${product.netWeight}`,
    product.drainedWeight && `Drained weight: ${product.drainedWeight}`,
    product.cansPerCase && `Cans per case: ${product.cansPerCase}`,
    product.origin && `Origin: ${product.origin}`,
    product.summary, product.description, "",
    range.preparations.length ? `Range packing options: ${range.preparations.join(", ")}` : "",
    range.cuts.length ? `Range cuts: ${range.cuts.join(", ")}` : "",
    "", "Contact SIMAK for confirmed pack sizes, case configurations and nutrition information.",
  ].filter((line) => line !== null && line !== undefined).join("\n");
  return new Response(sheet, { headers: {
    "Content-Type": "text/plain; charset=utf-8",
    "Content-Disposition": `attachment; filename="${product.slug}-spec-sheet.txt"`,
    "Cache-Control": "no-store",
  } });
}
