import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { CountUp } from "./CountUp";
import type { HomepageStats } from "./HeroAndStats";
import type { FacilityImage } from "./CompanySections";
import SiteButton from "@/components/site/SiteButton";

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#17678d]"><span aria-hidden="true" className="h-px w-8 bg-[#238db8]" />{children}</p>;
}

function Frame({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[1500px] px-5 sm:px-10 lg:px-16">{children}</div>;
}

const heading = "font-semibold leading-[1.05] tracking-[-0.055em] text-[#12345c] text-[clamp(2.3rem,4.5vw,4.6rem)]";
const copy = "text-base leading-[1.8] text-[#4d6072] sm:text-lg";

export function HomeHero() {
  return (
    <section id="home" className="relative isolate flex min-h-[clamp(480px,48vw,780px)] items-center overflow-hidden bg-[#0b3155] max-sm:pt-3">
      <div className="home-hero-photo absolute inset-y-0 right-0 w-full lg:w-[72%]">
        <Image src="/home/hero-1.jpg" alt="SIMAK seafood on the Omani coast" fill priority sizes="(max-width: 1024px) 100vw, 72vw" className="object-cover object-[center_82%]" />
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#0b3155] via-[#0b3155]/80 to-[#0b3155]/5 max-lg:bg-gradient-to-t max-lg:from-[#071e38]/95 max-lg:via-[#0b3155]/75 max-lg:to-[#0b3155]/40" />
      <svg aria-hidden="true" className="home-hero-grid pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1200 600" preserveAspectRatio="none">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={"h" + i} d={"M0 " + (i * 64) + " H1200"} pathLength="1" style={{ animationDelay: -i * 0.38 + "s" }} />
        ))}
        {Array.from({ length: 19 }, (_, i) => (
          <path key={"v" + i} className="hero-grid-vertical" data-tablet={i > 0 && i < 18 && i % 2 === 0 ? "" : undefined} data-mobile={i > 0 && i < 18 && i % 3 === 0 ? "" : undefined} d={"M" + (i * 68) + " 0 V600"} pathLength="1" style={{ animationDelay: -i * 0.24 - 1 + "s" }} />
        ))}
      </svg>
      <Frame>
        <div className="relative max-w-[760px] py-12 text-white sm:py-16">
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#b9e8ff]"><span className="h-px w-8 bg-[#7bd7ff]" />Made in Oman · Duqm</p>
          <h1 className="mt-5 text-[clamp(3.2rem,6.4vw,7rem)] font-semibold leading-[0.99] tracking-[-0.065em]">
            <span className="home-title-wave">From our oceans to your table.</span>
          </h1>
          <p className="mt-5 max-w-[510px] text-base leading-[1.8] text-[#e0f1fa] sm:text-lg">Premium canned tuna, sardine and mackerel, produced beside the Arabian Sea.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <SiteButton href="/products" variant="light">Explore products</SiteButton>
            <SiteButton href="/facilities" variant="onImage">See our facility</SiteButton>
          </div>
        </div>
      </Frame>
    </section>
  );
}

export function HomeNumbers({ values }: { values: HomepageStats }) {
  const stats = [
    [values.annual_cans, "Cans produced per year"],
    [values.raw_fish_capacity, "Raw fish intake capacity per year"],
    [values.facility_area, "Facility in Duqm, Oman"],
    [values.export_markets, "Markets across 6 regions"],
  ];
  const certifications = ["ISO 9001", "ISO 14001", "ISO 45001", "US FDA", "EU", "Halal", "HACCP", "ISO 22000"];
  return <section aria-label="SIMAK in numbers" className="bg-white max-sm:pt-3">
    <Frame><div className="grid grid-cols-2 border-y border-[#d7e2e9] lg:grid-cols-4">
      {stats.map(([value, label], index) => <div key={label} className={"py-6 sm:py-8 " + (index % 2 ? "border-l border-[#d7e2e9] pl-5 sm:pl-8" : "pr-4") + (index > 1 ? " border-t border-[#d7e2e9] lg:border-t-0" : "") + (index === 2 ? " lg:border-l lg:pl-8" : "")}>
        <strong className="block text-[clamp(1.6rem,3vw,3rem)] font-semibold leading-none tracking-[-0.055em] text-[#123c70]"><CountUp value={value} /></strong>
        <span className="mt-2 block text-sm leading-5 text-[#526477]">{label}</span>
      </div>)}
    </div></Frame>
    <div className="cert-carousel mt-5 border-y border-[#d7e2e9] py-3" aria-label="Certifications">
      <div className="cert-track">
        {[0, 1].map((copy) => <div key={copy} aria-hidden={copy === 1 ? true : undefined} className="cert-group min-w-[max(100vw,1000px)] gap-8 px-8 motion-reduce:min-w-0">
          {certifications.map((name) => <span key={name} className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#123c70]">
            <ShieldCheck size={18} strokeWidth={1.8} className="text-[#197cae]" />{name}
          </span>)}
        </div>)}
      </div>
    </div>
  </section>;
}

export function HomeCompany({ heading: title, paragraphs, imageUrl, imageAlt }: { heading: string; paragraphs: string[]; imageUrl: string; imageAlt: string }) {
  return <section id="about" className="scroll-mt-24 bg-white pt-11 pb-8 sm:py-12 lg:py-16">
    <Frame><div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <figure className="relative aspect-[1.7] overflow-hidden rounded-[20px] bg-[#e6eff4] sm:aspect-[1.22]">
        <Image src={imageUrl} alt={imageAlt} fill unoptimized sizes="(max-width: 1024px) 95vw, 48vw" className="object-cover" />
      </figure>
      <div><Eyebrow>Our company</Eyebrow><h2 className={"mt-5 " + heading}>{title}</h2>
        <div className="mt-6 space-y-4">{paragraphs.map((p, i) => <p key={i} className={copy}>{p}</p>)}</div>
        <SiteButton href="/about" variant="outline" className="mt-7">Discover our company</SiteButton>
      </div>
    </div></Frame>
  </section>;
}

const processSteps = [
  ["Sourcing", "Raw fish from local waters and international suppliers."],
  ["Intake checks", "Fish is received and inspected before processing."],
  ["Preparation", "Cleaning, cutting and sorting on the production line."],
  ["Cooking", "Fish is cooked and trimmed for flavor and texture."],
  ["Filling and sealing", "Packed in oil, brine or sauce, then sealed."],
  ["Sterilisation", "Retort processing makes each can shelf-stable."],
  ["Labelling", "SIMAK or private-label presentation."],
  ["Dispatch", "Shipped from Duqm to markets abroad."],
];

export function HomeProcess() {
  return <section id="process" className="home-blue-grid scroll-mt-24 pt-11 pb-8 sm:py-12 lg:py-16">
    <Frame><div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
      <div><Eyebrow>Ocean to table</Eyebrow><h2 className={"mt-5 max-w-lg " + heading}>The journey of every can.</h2></div>
      <div className="grid border-t border-[#cbdbe4] sm:grid-cols-2 sm:gap-x-8">
        {processSteps.map(([title, detail], i) => <article key={title} className="flex gap-4 border-b border-[#cbdbe4] py-5">
          <span className="pt-1 text-xs font-bold tracking-wider text-[#197cae]">{String(i + 1).padStart(2, "0")}</span>
          <div><h3 className="text-lg font-semibold text-[#12345c]">{title}</h3><p className="mt-1 text-sm leading-6 text-[#526477]">{detail}</p></div>
        </article>)}
      </div>
    </div></Frame>
  </section>;
}

const tradePoints = [
  ["Scale", "Over 100 million cans a year, with plans for 150 million."],
  ["Location", "Direct access to global shipping routes from Duqm."],
  ["Private label", "Manufacturing tailored to your brand and market."],
  ["Quality systems", "Automated lines supported by quality control."],
];

export function HomeTrade() {
  return <section id="trade" className="scroll-mt-24 bg-white pt-11 pb-8 sm:py-12 lg:py-16">
    <Frame><Eyebrow>Why SIMAK</Eyebrow><h2 className={"mt-5 " + heading}>A partner built for trade.</h2>
      <div className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
        {tradePoints.map(([title, detail], i) => <article key={title} className="border-t border-[#b8cbd8] py-5">
          <span className="text-xs font-bold tracking-wider text-[#197cae]">0{i + 1}</span>
          <h3 className="mt-4 text-xl font-semibold text-[#12345c]">{title}</h3><p className="mt-2 text-sm leading-7 text-[#526477] sm:text-base">{detail}</p>
        </article>)}
      </div>
    </Frame>
  </section>;
}

const facilityFallback: FacilityImage[] = [
  { url: "/home/facility-1.jpg", altText: "Fish handling at the SIMAK facility", title: "Fish handling and conveying" },
  { url: "/home/facility-2.jpg", altText: "SIMAK seafood preparation line", title: "Preparation and packing line" },
  { url: "/home/facility-3.jpg", altText: "Retort sterilisation equipment at SIMAK", title: "Retort sterilisation" },
];

export function HomeFacility({ images }: { images: FacilityImage[] }) {
  const gallery = (images.length ? images : facilityFallback).slice(0, 3);
  return <section id="facilities" className="scroll-mt-24 bg-[#f3f7f9] pt-11 pb-8 sm:py-12 lg:py-16">
    <Frame><div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
      <div><Eyebrow>Our facility</Eyebrow><h2 className={"mt-5 " + heading}>Built for seafood processing.</h2><p className={"mt-4 max-w-xl " + copy}>Automated production lines and quality control under one roof.</p></div>
      <SiteButton href="/facilities" variant="outline">Inside the facility</SiteButton>
    </div>
    <div className="mt-9 grid gap-5 md:grid-cols-3">{gallery.map((image) => <figure key={image.url}>
      <div className="relative aspect-[1.35] overflow-hidden rounded-[16px] bg-[#dce8ef]"><Image src={image.url} alt={image.altText || image.title} fill unoptimized sizes="(max-width: 768px) 95vw, 32vw" className="object-cover" /></div>
      <figcaption className="mt-3 text-sm font-medium text-[#526477]">{image.title}</figcaption>
    </figure>)}</div></Frame>
  </section>;
}

export function HomeSustainability({ heading: title, text, imageUrl, imageAlt }: { heading: string; text: string; imageUrl: string; imageAlt: string }) {
  const commitments = ["Dolphin-safe sourcing", "Less waste", "Renewable energy", "Water stewardship"];
  return <section id="sustainability" className="scroll-mt-24 bg-white pt-11 pb-8 sm:py-12 lg:py-16">
    <Frame><div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
      <div><Eyebrow>Sustainability</Eyebrow><h2 className={"mt-5 " + heading}>{title}</h2><p className={"mt-5 max-w-xl " + copy}>{text}</p>
        <ul className="mt-6 grid grid-cols-2 gap-x-5 border-t border-[#cbdbe4]">{commitments.map((item) =>
          <li key={item} className="border-b border-[#cbdbe4] py-3 text-sm font-semibold text-[#123c70]">{item}</li>)}</ul>
        <SiteButton href="/sustainability" variant="outline" className="mt-7">Our commitments</SiteButton>
      </div>
      <figure className="relative aspect-[1.2] overflow-hidden rounded-[20px] bg-[#e6eff4]"><Image src={imageUrl} alt={imageAlt} fill unoptimized sizes="(max-width: 1024px) 95vw, 50vw" className="object-cover" /></figure>
    </div></Frame>
  </section>;
}

const regions = [
  ["Gulf (GCC)", "Oman, UAE, Saudi Arabia, Qatar, Bahrain, Kuwait"],
  ["Levant", "Jordan, Lebanon, Syria"],
  ["Wider Middle East", "Iraq, Yemen, Türkiye"],
  ["North Africa", "Egypt, Libya"],
  ["Sub-Saharan Africa", "Chad, Ghana, Senegal, Tanzania"],
  ["Europe", "Germany"],
];

export function HomeMarkets({ count }: { count: string }) {
  return <section id="markets" className="home-blue-grid scroll-mt-24 pt-11 pb-8 sm:py-12 lg:py-16">
    <Frame><div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div><Eyebrow>Export markets</Eyebrow><h2 className={"mt-5 " + heading}>From Duqm to {count} markets.</h2>
        <p className={"mt-4 " + copy}>Our location by the Arabian Sea gives direct access to global shipping routes.</p>
        <div className="mt-6 border-t border-[#cbdbe4]">{regions.map(([name, countries]) => <div key={name} className="grid gap-1 border-b border-[#cbdbe4] py-3 sm:grid-cols-[150px_1fr] sm:gap-4">
          <strong className="text-sm text-[#12345c]">{name}</strong><span className="text-sm leading-6 text-[#526477]">{countries}</span>
        </div>)}</div>
      </div>
      <figure className="relative aspect-[1.17] overflow-hidden rounded-[20px] bg-[#e6eff4]"><Image src="/home/markets.png" alt="SIMAK export markets" fill sizes="(max-width: 1024px) 95vw, 48vw" className="object-cover" /></figure>
    </div></Frame>
  </section>;
}

const standards = [
  ["Halal", "Halal certification"], ["HACCP", "Hazard analysis and critical control points"],
  ["ISO 22000", "Food safety management"], ["ISO 9001", "Quality management"],
  ["ISO 14001", "Environmental management"], ["ISO 45001", "Occupational health and safety"],
  ["US FDA", "Compliance"], ["EU", "Compliance"],
];

export function HomeQuality() {
  return <section id="quality" className="scroll-mt-24 bg-white pt-11 pb-8 sm:py-12 lg:py-16">
    <Frame><div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
      <div><Eyebrow>Quality</Eyebrow><h2 className={"mt-5 " + heading}>Standards we work to.</h2>
        <SiteButton href="/quality-certifications" variant="outline" className="mt-7">Quality and certifications</SiteButton>
      </div>
      <div className="grid border-t border-[#cbdbe4] sm:grid-cols-2 sm:gap-x-8">
        {standards.map(([name, detail]) => <article key={name} className="border-b border-[#cbdbe4] py-4">
          <h3 className="text-lg font-semibold text-[#12345c]">{name}</h3><p className="mt-1 text-sm leading-6 text-[#526477]">{detail}</p>
        </article>)}
      </div>
    </div></Frame>
  </section>;
}

export function HomeClosing() {
  const questions = [
    ["What do you produce?", "Canned tuna, sardine and mackerel. Sardine, skipjack and yellowfin ranges are shown on this site."],
    ["Where is the facility?", "Our seafood processing facility is in the Fishery Zone of the Special Economic Zone of Duqm, Oman."],
    ["Do you offer private label?", "Yes. We can discuss product formats and packaging for your brand and market requirements."],
    ["Where do you export?", "We serve markets across the Gulf, wider Middle East, Africa and Europe."],
  ];
  return <>
    <section id="investors" className="home-investor-section scroll-mt-24 pt-11 pb-8 text-white sm:py-12 lg:py-16">
      <Frame>
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <div>
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#7cdbf5]">
              <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-[#3489c7] to-[#7cdbf5]" />
              Investor relations
            </p>
            <h2 className="mt-4 max-w-xl text-[clamp(2.3rem,4.5vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.055em]">Building trust, delivering value</h2>
            <p className="mt-4 max-w-lg text-base leading-[1.8] text-[#d5e6f4] sm:text-lg">We create long-term value through transparency, innovation and sustainable growth.</p>
            <SiteButton href="/contact" variant="light" className="mt-6">Contact investor relations</SiteButton>
          </div>
          <div className="border-t border-white/25">
            {[
              "Promoting sustainability and responsible ocean stewardship",
              "Investing in technology to enhance efficiency",
              "Expanding global market presence while empowering local communities",
            ].map((point, index) => (
              <div key={point} className="flex items-start gap-4 border-b border-white/25 py-5 sm:gap-6">
                <span aria-hidden="true" className="pt-1 text-sm font-semibold text-[#7cdbf5]">0{index + 1}</span>
                <p className="text-base leading-[1.7] text-[#e5eff7] sm:text-lg">{point}</p>
              </div>
            ))}
          </div>
        </div>
      </Frame>
    </section>
    <section id="questions" className="scroll-mt-24 bg-white pt-11 pb-8 sm:py-12 lg:py-16">
      <Frame><div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div><Eyebrow>Questions</Eyebrow><h2 className={"mt-5 " + heading}>What buyers ask us.</h2><SiteButton href="/contact" variant="outline" className="mt-7">Ask a question</SiteButton></div>
        <div className="border-t border-[#cbdbe4]">{questions.map(([question, answer]) => <details key={question} className="group border-b border-[#cbdbe4] py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-[#12345c] [&::-webkit-details-marker]:hidden">{question}<span aria-hidden="true" className="text-2xl font-normal text-[#197cae] group-open:rotate-45">+</span></summary>
          <p className="mt-3 max-w-xl text-base leading-7 text-[#526477]">{answer}</p>
        </details>)}</div>
      </div></Frame>
    </section>
  </>;
}
