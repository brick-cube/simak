import Image from "next/image";
import Link from "next/link";
import type { PublicProductRange } from "@/components/site/home/ProductExplorer";

export default function ProductRangeCards({
  ranges,
}: {
  ranges: PublicProductRange[];
}) {
  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {ranges.map((range) => {
        const image = range.imageUrl || range.products[0]?.images[0]?.url;
        const altText = range.products[0]?.images[0]?.altText || range.name;

        return (
          <article
            key={range.id}
            className="overflow-hidden rounded-[24px] border border-border bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(16,61,120,0.1)]"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-[#dff2fb]">
              {image ? (
                <Image
                  src={image}
                  alt={altText}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 92vw, (max-width: 1280px) 46vw, 31vw"
                  className="object-cover transition duration-500 hover:scale-[1.025]"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center p-8 text-center text-sm text-muted">
                  Product range image coming soon
                </div>
              )}
            </div>
            <div className="flex min-h-[250px] flex-col p-6 sm:p-7">
              <h3 className="text-2xl font-semibold text-action-deep">
                {range.name}
              </h3>
              <p className="mt-4 text-base leading-7 text-foreground">
                {range.description?.trim() ||
                  `Explore the ${range.name} range and its available preparations.`}
              </p>
              <Link
                href={`/products/${encodeURIComponent(range.slug)}`}
                className="mt-auto inline-flex w-fit items-center gap-2 pt-6 text-base font-semibold text-action-deep transition hover:text-action-blue"
              >
                Explore range <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
