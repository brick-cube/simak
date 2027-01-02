"use client";

import Image from "next/image";
import { useState } from "react";
import SiteButton from "@/components/site/SiteButton";
import type { PublicProductRange } from "./ProductExplorer";

export default function HomeRangeExplorer({ ranges }: { ranges: PublicProductRange[] }) {
  const [selected, setSelected] = useState<number | null>(null);
  const range = ranges.find((item) => item.id === selected) ?? ranges[0];
  const image = range?.imageUrl || range?.products.find((product) => product.images.length)?.images[0]?.url;
  const description = range?.description?.trim() || range?.products.find((product) => product.summary?.trim())?.summary;

  return <section id="products" className="scroll-mt-24 bg-white pt-10 pb-6 sm:py-8 lg:py-10">
    <div className="mx-auto max-w-[1500px] px-5 sm:px-10 lg:px-16">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#17678d]"><span className="h-px w-8 bg-[#238db8]" />Our products</p>
          <h2 className="mt-5 text-[clamp(2.3rem,4.5vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.055em] text-[#12345c]">Find your Simak.</h2>
        </div>
        <p className="max-w-md text-base leading-7 text-[#526477] sm:text-lg">Explore our seafood ranges and the preparations available for every market.</p>
      </div>
      {range ? <>
        <div aria-label="Product ranges" className="mt-6 flex gap-6 overflow-x-auto border-b border-[#cbdbe4]">
          {ranges.map((item) => <button key={item.id} type="button" aria-pressed={item.id === range.id} onClick={() => setSelected(item.id)}
            className={"shrink-0 border-b-2 pb-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#197cae] " + (item.id === range.id ? "border-[#197cae] text-[#123c70]" : "border-transparent text-[#607285] hover:text-[#123c70]")}>{item.name}</button>)}
        </div>
        <div className="mt-4 grid overflow-hidden rounded-[20px] border border-[#d5e2eb] lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative aspect-[16/9] w-full bg-[#e4f1f8] lg:aspect-auto lg:min-h-[clamp(270px,30vw,460px)]">
            {image ? <Image key={image} src={image} alt={range.name} fill unoptimized sizes="(max-width: 1500px) 95vw, 1372px" className="object-cover object-center" /> :
              <div className="absolute inset-0 grid place-items-center p-6 text-sm text-[#526477]">Product image coming soon</div>}
          </div>
          <div className="flex flex-col items-start justify-center p-5 sm:p-7 lg:p-8">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#17678d]">SIMAK range</span>
            <h3 className="mt-3 text-3xl font-semibold tracking-[-0.045em] text-[#12345c] sm:text-4xl">{range.name}</h3>
            {description && <p className="mt-4 max-w-lg text-base leading-7 text-[#526477]">{description}</p>}
            {range.preparations.length > 0 && <div className="mt-5 flex flex-wrap gap-2">{range.preparations.map((label, i) =>
              <span key={label + i} className="rounded-full border border-[#d5e2eb] px-3 py-1.5 text-xs font-medium text-[#526477]">{label}</span>)}</div>}
            <SiteButton href={"/products/" + encodeURIComponent(range.slug)} className="mt-7">View range</SiteButton>
          </div>
        </div>
      </> : <p className="mt-8 border-t border-[#cbdbe4] py-5 text-[#526477]">Our product range is coming soon.</p>}
    </div>
  </section>;
}
