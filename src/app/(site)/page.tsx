import { Suspense } from "react";

import { HeroSection } from "@/components/site/home/HeroAndStats";
import { HomePageContent } from "@/components/site/home/HomePageContent";
import HomepageBannerContent from "@/components/site/home/HomepageBannerContent";

export default function HomePage() {
  return (
    <main>
      <Suspense fallback={<div className="aspect-[7/3] w-full animate-pulse bg-surface-secondary" aria-hidden="true" />}>
        <HomepageBannerContent />
      </Suspense>
      <HeroSection />
      <Suspense fallback={<HomeContentFallback />}>
        <HomePageContent />
      </Suspense>
    </main>
  );
}

function HomeContentFallback() {
  return (
    <div className="space-y-5 px-6 py-16 sm:px-10" aria-hidden="true">
      <div className="mx-auto h-[420px] max-w-[1240px] animate-pulse rounded-[2rem] bg-surface-secondary" />
      <div className="mx-auto h-[380px] max-w-[1240px] animate-pulse rounded-3xl bg-surface-secondary" />
    </div>
  );
}


