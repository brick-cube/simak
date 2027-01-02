"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export type HomepageBannerItem = {
  id: number;
  title: string;
  imageUrl: string;
  imageAlt: string | null;
  ctaLabel: string | null;
  ctaUrl: string | null;
};

export default function HomepageBanners({ banners }: { banners: HomepageBannerItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  useEffect(() => {
    if (banners.length < 2) return;
    const timer = window.setInterval(() => setActiveIndex((current) => (current + 1) % banners.length), 6500);
    return () => window.clearInterval(timer);
  }, [banners.length]);

  const banner = banners[activeIndex] ?? banners[0];
  if (!banner) return null;
  const image = <div className="relative aspect-[7/3] w-full overflow-hidden bg-[#edf5f9]">
    <Image src={banner.imageUrl} alt={banner.imageAlt || banner.title} fill unoptimized sizes="(max-width: 768px) 95vw, 90vw" priority={activeIndex === 0} className="object-contain" />
  </div>;

  return <section aria-label="Homepage banners" className="homepage-banner-backdrop px-5 pt-7 pb-4 sm:px-10 sm:py-4 lg:px-16 lg:py-6">
    <div className="seafood-tin relative mx-auto max-w-[1372px]">
      <div className="seafood-tin-label">
        {banner.ctaUrl ? <Link href={banner.ctaUrl} aria-label={banner.ctaLabel ? banner.ctaLabel + ": " + banner.title : banner.title} className="block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#197cae]">{image}</Link> : image}
      </div>
      <svg className="seafood-tin-tab" viewBox="0 0 64 42" aria-hidden="true">
        <defs>
          <linearGradient id="tin-tab-metal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f7fafb" />
            <stop offset="0.42" stopColor="#a4b2bc" />
            <stop offset="0.58" stopColor="#eaf0f3" />
            <stop offset="1" stopColor="#758793" />
          </linearGradient>
        </defs>
        <path fill="url(#tin-tab-metal)" fillRule="evenodd" stroke="#71828d" strokeWidth="1.4" d="M13 3h33c9 0 15 7 15 17s-6 18-15 18H15C6 38 3 31 3 22 3 12 6 3 13 3Zm14 7c-6 0-9 4-9 10s3 10 9 10h17c6 0 10-4 10-10s-4-10-10-10H27Z" />
        <circle cx="11" cy="21" r="4" fill="#c6d0d6" stroke="#788995" />
      </svg>
    </div>
    {banners.length > 1 && <div className="mx-auto mt-4 flex w-fit items-center gap-3 rounded-full border border-[#d7e2e9] bg-white px-4 py-2" role="group" aria-label="Choose homepage banner">
        {banners.map((item, index) => <button key={item.id} type="button" aria-label={"Show banner " + (index + 1) + ": " + item.title} aria-current={index === activeIndex ? "true" : undefined} onClick={() => setActiveIndex(index)}
          className={"size-2.5 rounded-full transition " + (index === activeIndex ? "bg-[#123c70]" : "bg-[#b5c7d3] hover:bg-[#197cae]")} />)}
    </div>}
  </section>;
}

