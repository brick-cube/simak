import Image from "next/image";
import { Database, Fish, Globe2, Ruler } from "lucide-react";
import CorporatePageHeader from "@/components/site/CorporatePageHeader";
import { ProcessSection } from "@/components/site/home/CompanySections";
import {
  ContactFooter,
  type FooterDetails,
} from "@/components/site/home/ClosingSections";
import { CountUp } from "@/components/site/home/CountUp";
import type { HomepageStats } from "@/components/site/home/HeroAndStats";

export type FacilityGalleryImage = {
  url: string;
  altText: string;
  title: string;
};

const facilityHighlights = [
  {
    title: "Capacity today",
    text: "More than 100 million cans a year, and over 16,000 MT of finished seafood products.",
  },
  {
    title: "Room to grow",
    text: "Designed to scale, with plans to expand to 150 million cans a year.",
  },
  {
    title: "Strategic location",
    text: "Duqm offers direct access to global shipping routes.",
  },
];

const fallbackFacilityImages: FacilityGalleryImage[] = [
  {
    url: "/home/facility-1.jpg",
    altText: "Fish handling and conveying at the SIMAK facility",
    title: "Fish handling and conveying",
  },
  {
    url: "/home/facility-2.jpg",
    altText: "Seafood preparation and packing line at the SIMAK facility",
    title: "Preparation and packing line",
  },
  {
    url: "/home/facility-3.jpg",
    altText: "Retort sterilisation equipment at the SIMAK facility",
    title: "Retort sterilisation",
  },
];

export default function FacilitiesPageContent({
  title,
  navigationLabel,
  excerpt,
  stats,
  images,
  footer,
}: {
  title: string;
  navigationLabel: string | null;
  excerpt: string | null;
  stats: HomepageStats;
  images: FacilityGalleryImage[];
  footer: FooterDetails;
}) {
  const galleryImages = images.length ? images : fallbackFacilityImages;
  const numberStats = [
    {
      value: stats.annual_cans,
      label: "cans produced per year",
      icon: Database,
    },
    {
      value: stats.raw_fish_capacity,
      label: "raw fish intake capacity per year, up to",
      icon: Fish,
    },
    {
      value: stats.facility_area,
      label: "facility in Duqm, Oman",
      icon: Ruler,
    },
    {
      value: stats.export_markets,
      label: "markets across 6 regions",
      icon: Globe2,
    },
  ];
  return (
    <main>
      <CorporatePageHeader
        title={title}
        navigationLabel={navigationLabel}
        excerpt={excerpt}
      />
      <section
        aria-label="Facility statistics"
        className="bg-action-deep px-6 py-11 text-white sm:px-10 sm:py-14"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-4 lg:gap-12">
          {numberStats.map(({ value, label, icon: Icon }) => (
            <article key={label}>
              <Icon size={24} strokeWidth={1.8} className="text-accent-cyan" />
              <strong className="mt-4 block text-3xl font-bold leading-none tracking-tight sm:text-4xl">
                <CountUp value={value} />
              </strong>
              <span className="mt-2 block max-w-[230px] text-sm leading-6 text-primary-light">
                {label}
              </span>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-background px-6 py-16 sm:px-10 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight text-action-deep sm:text-5xl lg:text-[56px]">
            Inside the facility
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-foreground sm:text-lg">
            Seafood processing technology, automated production lines and
            quality control systems.
          </p>
          {galleryImages.length ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {galleryImages.map((image, index) => (
                <figure key={`${image.url}-${index}`} className="min-w-0">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-surface-secondary">
                    <Image
                      src={image.url}
                      alt={image.altText || image.title || "SIMAK facility"}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 31vw"
                      className="object-cover transition duration-500 hover:scale-[1.025]"
                    />
                  </div>
                  <figcaption className="mt-3 text-sm leading-6 text-muted">
                    {image.title}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-2xl border border-dashed border-border bg-surface-secondary p-10 text-center text-sm text-muted">
              Add images to the Facilities category in the admin Media Library
              to show them here.
            </div>
          )}
        </div>
      </section>
      <section className="bg-surface-secondary px-6 py-14 sm:px-10 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3 md:gap-8">
          {facilityHighlights.map((highlight) => (
            <article key={highlight.title}>
              <span className="block h-[2px] w-full bg-gradient-to-r from-action-deep via-action-blue to-accent-cyan" />
              <h2 className="mt-5 text-xl font-semibold text-foreground">
                {highlight.title}
              </h2>
              <p className="mt-3 text-base leading-7 text-foreground">
                {highlight.text}
              </p>
            </article>
          ))}
        </div>
      </section>
      <ProcessSection />
      <ContactFooter details={footer} />
    </main>
  );
}
