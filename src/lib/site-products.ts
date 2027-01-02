import type { PublicProductRange } from "@/components/site/home/ProductExplorer";
import { db } from "@/prisma/db";
import { productSpecificationData, productSpecificationForm } from "@/lib/product-specifications";

export async function getPublicProductRanges(): Promise<PublicProductRange[]> {
  const [categories, products] = await Promise.all([
    db.orm.public.ProductCategory.where({ isActive: true })
      .orderBy((category) => category.sortOrder.asc())
      .all(),
    db.orm.public.Product.where({ status: "PUBLISHED" })
      .include("category")
      .include("images", (images) =>
        images.orderBy((image) => image.sortOrder.asc()),
      )
      .orderBy((product) => product.sortOrder.asc())
      .all(),
  ]);

  const rangeMap = new Map<number, PublicProductRange>(
    categories.map((category) => [
      category.id,
      {
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        imageUrl: category.imageUrl,
        preparations: [...(category.preparations ?? [])],
        cuts: [...(category.cuts ?? [])],
        products: [],
      },
    ]),
  );

  for (const product of products) {
    const range = rangeMap.get(product.category.id);
    if (!range) continue;
    range.products.push({
      id: product.id,
      name: product.name,
      slug: product.slug,
      summary: product.summary,
      description: product.description,
      ...productSpecificationData(productSpecificationForm(product)),
      images: product.images.map((image) => ({
        url: image.url,
        altText: image.altText ?? product.name,
      })),
    });
  }

  return [...rangeMap.values()];
}
