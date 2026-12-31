
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Database,
  Fish,
} from "lucide-react";

export type PublicProductImage = {
  url: string;
  altText: string;
};

export type PublicRangeProduct = {
  id: number;
  name: string;
  slug: string;
  summary: string | null;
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
  introduction = "Choose a range to see its cans and preparations.",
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
    : "No product ranges are published yet. Add an active category and publish its products in the admin to show them here.";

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
      className="product-explorer scroll-mt-24 px-5 py-12 sm:px-12 sm:py-20 bg-background/70"
    >
      <div className="mx-auto max-w-7xl">

        {/* SECTION HEADING */}

        <div className="mb-8">

          <p className="mb-4 flex items-center gap-3 text-base font-bold text-[#0876a5]">
            <span className="h-[3px] w-9 rounded-full bg-gradient-to-r from-[#0876a5] to-[#35c9ed]" />
            {eyebrow}
          </p>

          <h2 className="text-[clamp(2.6rem,3.5vw,3.4rem)] font-semibold leading-[1.12] tracking-[-0.035em] text-[#103d78]">
            {heading}
          </h2>

          <p className="mt-3 text-base leading-7 text-[#303b49] sm:text-xl">
            {introduction}
          </p>

        </div>

        {/* PRODUCT CATEGORY TABS */}

        {showRangeTabs && ranges.length > 0 && (
          <div
            role="tablist"
            aria-label="Product ranges"
            className="mb-5 flex flex-wrap gap-3"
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
                    inline-flex min-h-[48px] items-center gap-3
                    rounded-full border px-5 py-2
                    text-base font-semibold
                    transition-all duration-200
                    ${
                      selected
                        ? "border-[#063c7f] bg-[#063c7f] text-white shadow-sm"
                        : "border-[#dce4e9] bg-white text-[#103d78] hover:border-[#168bb8] hover:bg-[#edf8fc]"
                    }
                  `}
                >
                  {index === 0 ? (
                    <Fish size={25} strokeWidth={1.8} />
                  ) : (
                    <Database size={25} strokeWidth={1.8} />
                  )}

                  {range.name}
                </button>
              );
            })}
          </div>
        )}

        {/* PRODUCT DISPLAY PANEL */}

        <div
          className="
            grid overflow-hidden rounded-[34px]
            border border-[#dce4e9]
            bg-white p-4
            sm:p-6
            lg:grid-cols-[1.17fr_1fr]
            lg:items-stretch lg:gap-8
          "
        >

          {/* LEFT IMAGE */}

          <div
            className="
              product-explorer-image
              relative min-h-[160px] overflow-hidden
              rounded-[21px]
              bg-[#dff2fb]
              sm:min-h-[320px]
            "
          >

            {panelImage ? (
              <Image
                src={panelImage.url}
                alt={
                  panelImage.altText ||
                  activeRange?.name ||
                  "SIMAK product range"
                }
                fill
                unoptimized
                sizes="(max-width: 1024px) 95vw, 52vw"
                className="object-cover object-center"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center p-8">
                <p className="max-w-sm text-center text-sm leading-6 text-[#64748b]">
                  {activeRange
                    ? "Product images for this range haven’t been added yet."
                    : "Published product images will appear here."}
                </p>
              </div>
            )}

          </div>

          {/* RIGHT CONTENT */}

          <div className="flex flex-col justify-center px-2 py-5 sm:px-4 sm:py-4 lg:px-5 lg:py-6">

            <h3 className="text-xl md:text-[clamp(1.9rem,2.3vw,2.3rem)] font-semibold leading-tight tracking-tight text-[#103d78]">
              {activeRange?.name ?? "Products coming soon"}
            </h3>

            <p className="mt-4 max-w-[620px] text-sm leading-[1.8] text-[#303b49] sm:text-lg">
              {description}
            </p>

            {/* PRODUCT PREPARATIONS */}

            {products.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-3">

                {preparations.slice(0, 6).map((preparation, index) => (
                  <span
                    key={`${preparation.label}-${index}`}
                    className="
                      inline-flex min-h-[36px] sm:min-h-[42px] items-center
                      rounded-full border border-[#dce4e9]
                      bg-white px-4 py-1
                      text-xs sm:text-sm font-medium text-[#303b49]
                      transition-colors
                      hover:border-[#8bcde3]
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
                  mt-7 inline-flex h-[54px] w-fit min-w-[200px]
                  items-center justify-center gap-4
                  rounded-full
                  bg-gradient-to-r from-[#073c80] to-[#0872c5]
                  px-6
                  text-base font-semibold text-white
                  shadow-sm
                  transition-all duration-300
                  hover:-translate-y-0.5 hover:brightness-110
                "
              >
                View range
                <ArrowRight size={20} />
              </Link>
            )}

          </div>

        </div>

      </div>
    </section>
  );
}
