
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  Database,
  Fish,
  Flame,
  ShieldCheck,
  Ship,
  Tag,
  Waves,
  Recycle,
  Sun,
  Droplet,
} from "lucide-react";

/* =========================================
   PROCESS SECTION
========================================= */

export function ProcessSection() {
  const steps = [
    [Fish, "Sourcing", "Raw fish from local waters and international suppliers."],
    [Check, "Intake checks", "Fish is received and inspected before processing."],
    [Building2, "Preparation", "Cleaning, cutting and sorting on the production line."],
    [Flame, "Cooking", "Fish is cooked and trimmed for flavor and texture."],
    [Database, "Filling and sealing", "Packed in oil, brine or sauce, then sealed."],
    [ShieldCheck, "Sterilisation", "Retort processing makes each can shelf-stable."],
    [Tag, "Labelling", "Simak or private-label presentation."],
    [Ship, "Dispatch", "Shipped from Duqm to markets abroad."],
  ] as const;

  return (
    <section
      id="process"
      className="
        relative isolate scroll-mt-24 overflow-hidden
        bg-[radial-gradient(ellipse_at_85%_5%,rgba(0,91,160,0.42),transparent_43%),linear-gradient(110deg,#020f27_0%,#031630_60%,#03132c_100%)]
        px-6 py-16 text-white
        sm:px-10 sm:py-20
      "
    >
      {/* Background grid */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0 -z-10
          bg-[linear-gradient(rgba(132,180,219,0.065)_1px,transparent_1px),linear-gradient(90deg,rgba(132,180,219,0.065)_1px,transparent_1px)]
          bg-[size:54px_54px]
        "
      />

      <div className="mx-auto max-w-7xl">

        <p className="mb-4 flex items-center gap-3 text-[15px] font-bold text-[#35c9ed]">
          <span className="h-[2px] w-8 bg-gradient-to-r from-[#35c9ed] to-[#0876a5]" />
          Ocean to table
        </p>

        <h2 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
          The journey of every can
        </h2>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {steps.map(([Icon, title, detail], index) => (
            <article
              key={title}
              className="
                relative min-h-[258px]
                rounded-[23px]
                border border-white/15
                bg-white/5
                p-7
                transition-all duration-300
                hover:-translate-y-1
                hover:border-cyan-300/40
                hover:bg-white/10
              "
            >

              {/* Number */}
              <span className="
                absolute right-5 top-7
                text-[44px] font-bold leading-none tracking-tight
                text-[#345779]/65
              ">
                {String(index + 1).padStart(2, "0")}
              </span>

              {/* Icon */}
              <div className="
                flex size-[64px] items-center justify-center
                rounded-[19px]
                border border-cyan-200/20
                bg-transparent
                text-[#38d1f5]
              ">
                <Icon size={27} strokeWidth={1.9} />
              </div>

              <h3 className="mt-5 text-[21px] font-bold leading-tight text-white">
                {title}
              </h3>

              <p className="mt-5 max-w-[270px] text-[16px] leading-[1.8] text-[#d0e0f1]">
                {detail}
              </p>

            </article>
          ))}

        </div>
      </div>
    </section>
  );
}


/* =========================================
   FACILITY SECTION
========================================= */

export type FacilityImage = {
  url: string;
  altText: string;
  title: string;
};

export function FacilitySection({
  heading,
  text,
  images,
}: {
  heading: string;
  text: string;
  images: FacilityImage[];
}) {
  const galleryImages = images.length
    ? images.slice(0, 3)
    : [
        { url: "/home/facility-1.jpg", altText: "Fish handling at the SIMAK facility", title: "Fish handling and conveying" },
        { url: "/home/facility-2.jpg", altText: "SIMAK seafood preparation line", title: "Preparation and packing line" },
        { url: "/home/facility-3.jpg", altText: "Retort sterilisation equipment at SIMAK", title: "Retort sterilisation" },
      ];

  return (
    <section
      id="facilities"
      className="scroll-mt-24 overflow-hidden bg-[#f3f8fc] px-6 py-16 sm:px-10 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-9 flex flex-col gap-6 md:flex-row md:items-end md:justify-between lg:mb-12">
          <div className="max-w-2xl">
            <p className="mb-4 flex items-center gap-3 text-sm font-bold uppercase tracking-[0.18em] text-action-blue">
              <span className="h-[2px] w-9 bg-gradient-to-r from-action-deep to-accent-cyan" />
              Made in Duqm
            </p>
            <h2 className="text-3xl font-bold leading-[1.08] tracking-tight text-action-deep sm:text-4xl lg:text-[52px]">
              {heading}
            </h2>
          </div>
          <div className="max-w-md md:pb-1">
            <p className="text-base leading-7 text-[#475568] sm:text-lg">{text}</p>
            <Link href="/facilities" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-action-deep transition hover:text-action-blue">
              Inside the facility <ArrowRight size={17} />
            </Link>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[1.55fr_1fr] md:gap-4">
          {galleryImages[0] && (
            <figure className="group relative min-h-[320px] overflow-hidden rounded-[26px] bg-[#dce9f0] md:min-h-[470px]">
              <Image src={galleryImages[0].url} alt={galleryImages[0].altText} fill unoptimized sizes="(max-width: 768px) 92vw, 58vw" className="object-cover transition duration-700 group-hover:scale-[1.025]" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061a34]/90 via-[#061a34]/35 to-transparent px-6 pb-6 pt-20 text-white sm:px-8 sm:pb-8">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-accent-cyan">01 / Processing</span>
                <span className="mt-2 block text-xl font-semibold sm:text-2xl">{galleryImages[0].title}</span>
              </figcaption>
            </figure>
          )}
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 md:gap-4">
            {galleryImages.slice(1, 3).map((asset, index) => (
              <figure key={`${asset.url}-${index}`} className="group relative min-h-[230px] overflow-hidden rounded-[26px] bg-[#dce9f0] md:min-h-0">
                <Image src={asset.url} alt={asset.altText} fill unoptimized sizes="(max-width: 768px) 45vw, 38vw" className="object-cover transition duration-700 group-hover:scale-[1.035]" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061a34]/85 to-transparent px-5 pb-5 pt-14 text-base font-semibold text-white sm:px-6 sm:pb-6">
                  <span className="mr-2 text-xs font-bold tracking-widest text-accent-cyan">0{index + 2}</span>{asset.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}


/* =========================================
   SUSTAINABILITY SECTION
========================================= */

export function SustainabilitySection({
  heading,
  text,
  imageUrl,
  imageAlt,
}: {
  heading: string;
  text: string;
  imageUrl: string;
  imageAlt: string;
}) {
  const points = [
    [Waves, "01", "Dolphin-safe sourcing", "Protecting marine life is part of responsible seafood."],
    [Recycle, "02", "Less waste", "Making better use of materials throughout production."],
    [Sun, "03", "Renewable energy", "Solar power supports a more efficient operation."],
    [Droplet, "04", "Water stewardship", "Reuse systems help conserve water at the facility."],
  ] as const;

  return (
    <section
      id="sustainability"
      className="scroll-mt-24 bg-[#eaf3f9] px-6 py-16 sm:px-10 sm:py-20 lg:py-24"
    >
      <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-center lg:gap-16">
        <div className="relative min-h-[410px] overflow-hidden rounded-[28px] bg-[#c8dce8] sm:min-h-[530px]">
          <Image src={imageUrl} alt={imageAlt} fill unoptimized sizes="(max-width: 1024px) 92vw, 44vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#061a34]/75 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 max-w-lg p-7 text-white sm:p-9">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-accent-cyan">Our responsibility</span>
            <p className="mt-3 text-xl font-medium leading-snug sm:text-2xl">Better seafood depends on the choices we make at every step.</p>
          </div>
        </div>

        <div className="py-1">
          <p className="mb-4 flex items-center gap-3 text-sm font-bold uppercase tracking-[0.18em] text-action-blue">
            <span className="h-[2px] w-9 bg-gradient-to-r from-action-deep to-accent-cyan" />
            Sustainability
          </p>
          <h2 className="max-w-2xl text-3xl font-bold leading-[1.08] tracking-tight text-action-deep sm:text-4xl lg:text-[52px]">{heading}</h2>
          <p className="mt-5 max-w-2xl text-base leading-8 text-[#475568] sm:text-lg">{text}</p>
          <div className="mt-8 border-t border-[#c8d8e5]">
            {points.map(([Icon, number, title, detail]) => (
              <article key={title} className="grid grid-cols-[34px_26px_1fr] gap-3 border-b border-[#c8d8e5] py-4 sm:grid-cols-[42px_30px_1fr] sm:gap-4 sm:py-5">
                <span className="pt-1 text-xs font-bold tracking-wider text-action-blue">{number}</span>
                <Icon size={20} strokeWidth={1.8} className="mt-0.5 text-action-blue" />
                <div>
                  <h3 className="font-semibold text-action-deep">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#536276] sm:text-base">{detail}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}


/* =========================================
   TRADE SECTION
========================================= */

export function TradeSection() {
  const points = [
    [Building2, "Scale", "Over 100 million cans a year, with plans for 150 million."],
    [Ship, "Location", "Direct access to global shipping routes from Duqm."],
    [Tag, "Private label", "Manufacturing tailored to your brand and market."],
    [ShieldCheck, "Quality systems", "Automated lines supported by quality control."],
  ] as const;

  return (
    <section id="trade" className="scroll-mt-24 overflow-hidden bg-[#061b38] px-6 py-16 text-white sm:px-10 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid gap-8 border-b border-white/15 pb-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-16 lg:pb-14">
          <div>
            <p className="mb-4 flex items-center gap-3 text-sm font-bold uppercase tracking-[0.18em] text-accent-cyan">
              <span className="h-[2px] w-9 bg-gradient-to-r from-action-blue to-accent-cyan" />
              Why SIMAK
            </p>
            <h2 className="max-w-xl text-3xl font-bold leading-[1.08] tracking-tight sm:text-4xl lg:text-[52px]">A partner built for trade.</h2>
          </div>
          <p className="max-w-2xl text-base leading-8 text-[#c6d6e8] sm:text-lg">
            From Duqm, we combine industrial scale with the flexibility to build products for the markets our partners serve.
          </p>
        </div>

        <div className="grid divide-y divide-white/15 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {points.map(([Icon, title, detail], index) => (
            <article key={title} className="group relative py-7 sm:px-6 sm:py-8 lg:px-7 lg:first:pl-0 lg:last:pr-0">
              <div className="flex items-start justify-between gap-4">
                <Icon size={24} strokeWidth={1.7} className="text-accent-cyan transition-transform duration-300 group-hover:-translate-y-1" />
                <span className="text-sm font-semibold tracking-[0.16em] text-white/30">0{index + 1}</span>
              </div>
              <h3 className="mt-7 text-xl font-semibold text-white">{title}</h3>
              <p className="mt-3 max-w-[270px] text-sm leading-7 text-[#b8c9dc] sm:text-base">{detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
