"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export type HomepageBannerItem = { id: number; title: string; imageUrl: string; imageAlt: string | null; ctaLabel: string | null; ctaUrl: string | null };

export default function HomepageBanners({ banners }: { banners: HomepageBannerItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  useEffect(() => {
    if (banners.length < 2) return;
    const timer = window.setInterval(() => setActiveIndex((current) => (current + 1) % banners.length), 6500);
    return () => window.clearInterval(timer);
  }, [banners.length]);
  if (!banners.length) return null;
  const banner = banners[activeIndex];
  const image = <div className="relative aspect-[49/20] w-full overflow-hidden bg-surface-secondary"><Image src={banner.imageUrl} alt={banner.imageAlt || banner.title} fill unoptimized sizes="100vw" priority={activeIndex === 0} className="object-contain" /></div>;
  return <section aria-label="Homepage banners" className="bg-background"><div className="relative mx-auto w-full">{banner.ctaUrl ? <Link href={banner.ctaUrl} aria-label={banner.ctaLabel ? `${banner.ctaLabel}: ${banner.title}` : banner.title} className="block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-blue">{image}</Link> : image}{banners.length > 1 && <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-hero-deep/55 px-3 py-2 backdrop-blur-sm" role="group" aria-label="Choose homepage banner">{banners.map((item, index) => <button key={item.id} type="button" aria-label={`Show banner ${index + 1}: ${item.title}`} aria-current={index === activeIndex ? "true" : undefined} onClick={() => setActiveIndex(index)} className={`size-2.5 rounded-full transition ${index === activeIndex ? "bg-white" : "bg-white/55 hover:bg-white/80"}`} />)}</div>}</div></section>;
}

