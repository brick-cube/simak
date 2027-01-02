
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Database,
  Fish,
} from "lucide-react";
import type { ProductSpecifications } from "@/lib/product-specifications";

export type PublicProductImage = {
  url: string;
  altText: string;
};

export type PublicRangeProduct = ProductSpecifications & {
  id: number;
  name: string;
  slug: string;
  summary: string | null;
  description: string | null;
  images: PublicProductImage[];
};

export type PublicProductRange = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  preparations: string[];
  cuts: string[];
  products: PublicRangeProduct[];
};

export default function ProductExplorer({
  ranges,
  eyebrow = "Product explorer",
  heading = "Find your Simak",
  introduction = "Discover our seafood range, thoughtfully prepared for every table.",
  showRangeTabs = true,
  showRangeLink = true,
}: {
  ranges: PublicProductRange[];
  eyebrow?: string;
  heading?: string;
  introduction?: string;
  showRangeTabs?: boolean;
  showRangeLink?: boolean;
}) {
  const [activeRangeId, setActiveRangeId] = useState<number | null>(null);

  const activeRange =
    ranges.find((range) => range.id === activeRangeId) ?? ranges[0];

  const products = activeRange?.products ?? [];

  const description = activeRange
    ? activeRange.description?.trim() ||
      products.find((product) => product.summary?.trim())?.summary ||
      "Explore this product range and its available preparations."
    : "Our product range is coming soon.";

  const firstProductImage = products.find(
    (product) => product.images.length > 0
  )?.images[0];

  const panelImage = activeRange?.imageUrl
    ? {
        url: activeRange.imageUrl,
        altText: activeRange.name,
      }
    : firstProductImage
      ? {
          url: firstProductImage.url,
          altText: firstProductImage.altText,
        }
      : null;

  const preparations = activeRange?.preparations.length
    ? activeRange.preparations.map((label) => ({ label }))
    : products.map((product) => {
        const prefix = activeRange?.name ?? "";

        const rest = product.name
          .toLocaleLowerCase()
          .startsWith(prefix.toLocaleLowerCase())
          ? product.name
              .slice(prefix.length)
              .replace(/^\s*(?:in|with)?\s*/i, "")
              .trim()
          : product.name;

        return { label: rest || product.name };
      });

  return (
    <section
      id="products"
      className="
        product-explorer
        scroll-mt-24
        overflow-hidden
        bg-white
        px-4 py-12
        sm:px-8 sm:py-16
        lg:py-20
      "
    >
      <div className="mx-auto max-w-[1320px]">

        {/* SECTION HEADING */}

        <div className="mb-7 lg:mb-9">
          <p className="
            mb-3
            flex items-center gap-3
            text-sm font-bold
            text-[#0876a5]
          ">
            <span className="
              h-[2px] w-8
              rounded-full
              bg-gradient-to-r
              from-[#0876a5] to-[#35c9ed]
            " />
            {eyebrow}
          </p>

          <h2 className="
            max-w-[750px]
            text-[clamp(2rem,3.5vw,3.25rem)]
            font-semibold
            leading-[1.1]
            tracking-[-0.045em]
            text-[#103d78]
          ">
            {heading}
          </h2>

          <p className="
            mt-3
            max-w-[600px]
            text-sm leading-6
            text-[#64748b]
            sm:text-base
          ">
            {introduction}
          </p>
        </div>

        {/* PRODUCT CATEGORY TABS */}

        {showRangeTabs && ranges.length > 0 && (
          <div
            role="tablist"
            aria-label="Product ranges"
            className="
              mb-6
              flex gap-2.5
              overflow-x-auto
              pb-2
              scrollbar-hide
            "
          >
            {ranges.map((range, index) => {
              const selected = range.id === activeRange?.id;

              return (
                <button
                  key={range.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveRangeId(range.id)}
                  className={`
                    inline-flex min-h-[42px] shrink-0
                    items-center justify-center gap-2
                    rounded-full border
                    px-4 sm:px-5
                    text-xs sm:text-sm
                    font-semibold
                    transition-all duration-300
                    ${
                      selected
                        ? "border-[#063c7f] bg-[#063c7f] text-white shadow-sm"
                        : "border-[#e5ebf0] bg-white text-[#103d78] hover:border-[#168bb8] hover:bg-[#f3fbfe]"
                    }
                  `}
                >
                  {index === 0 ? (
                    <Fish size={19} strokeWidth={1.8} />
                  ) : (
                    <Database size={19} strokeWidth={1.8} />
                  )}

                  {range.name}
                </button>
              );
            })}
          </div>
        )}

        {/* MAIN PRODUCT CARD */}

        <div
          className="
            relative grid
            overflow-hidden
            rounded-[22px]
            border border-[#e8edf1]
            bg-white
            p-2
            shadow-[0_10px_35px_rgba(16,61,120,0.045)]
            sm:rounded-[28px]
            sm:p-4
            lg:grid-cols-[1.05fr_0.95fr]
            lg:items-center
            lg:gap-7
            xl:gap-10
          "
        >

          {/* PRODUCT IMAGE */}

          <div
            className="
              product-explorer-image
              group relative
              min-h-[200px]
              overflow-hidden
              rounded-[16px]
              bg-[#eef8fc]
              sm:min-h-[300px]
              lg:min-h-[410px]
            "
          >
            {panelImage ? (
              <Image
                key={panelImage.url}
                src={panelImage.url}
                alt={
                  panelImage.altText ||
                  activeRange?.name ||
                  "SIMAK product range"
                }
                fill
                unoptimized
                sizes="(max-width: 640px) 95vw, (max-width: 1024px) 90vw, 52vw"
                className="
                  object-cover object-center
                  transition-transform duration-700
                  group-hover:scale-[1.025]
                "
              />
            ) : (
              <div className="
                absolute inset-0
                grid place-items-center
                p-6
              ">
                <p className="
                  max-w-sm text-center
                  text-sm leading-6
                  text-[#64748b]
                ">
                  {activeRange
                    ? "Product images for this range haven’t been added yet."
                    : "Published product images will appear here."}
                </p>
              </div>
            )}
          </div>

          {/* PRODUCT INFORMATION */}

          <div className="
            flex flex-col justify-center
            px-3 py-5
            sm:px-5 sm:py-7
            lg:px-4 lg:py-8
            xl:px-6
          ">

            <span className="
              text-[11px]
              font-bold
              uppercase
              tracking-[0.17em]
              text-[#1590b8]
            ">
              SIMAK COLLECTION
            </span>

            <h3 className="
              mt-3
              text-[clamp(1.55rem,2.5vw,2.4rem)]
              font-semibold
              leading-tight
              tracking-[-0.035em]
              text-[#103d78]
            ">
              {activeRange?.name ?? "Products coming soon"}
            </h3>

            <p className="
              mt-3
              max-w-[540px]
              text-sm leading-7
              text-[#596777]
              sm:text-base
            ">
              {description}
            </p>

            {/* PRODUCT PREPARATIONS */}

            {products.length > 0 && preparations.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {preparations.slice(0, 6).map((preparation, index) => (
                  <span
                    key={`${preparation.label}-${index}`}
                    className="
                      inline-flex min-h-[34px]
                      items-center
                      rounded-full
                      border border-[#e4eaf0]
                      bg-white
                      px-3.5 py-1.5
                      text-xs font-medium
                      text-[#34465a]
                      transition-colors
                      hover:border-[#a6d6e7]
                      hover:bg-[#f3fbfe]
                    "
                  >
                    {preparation.label}
                  </span>
                ))}
              </div>
            )}

            {/* VIEW RANGE BUTTON */}

            {showRangeLink && activeRange && (
              <Link
                href={`/products/${encodeURIComponent(activeRange.slug)}`}
                className="
                  group
                  mt-6
                  inline-flex
                  h-[46px] w-fit min-w-[160px]
                  items-center justify-center gap-3
                  rounded-full
                  bg-[#063c7f]
                  px-5
                  text-sm font-semibold text-white
                  transition-all duration-300
                  hover:-translate-y-0.5
                  hover:bg-[#0868bd]
                "
              >
                View range

                <ArrowRight
                  size={17}
                  className="
                    transition-transform duration-300
                    group-hover:translate-x-1
                  "
                />
              </Link>
            )}

          </div>
        </div>

      </div>
    </section>
  );
}
