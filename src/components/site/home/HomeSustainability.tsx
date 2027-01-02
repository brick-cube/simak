import Image from "next/image";
import { Droplet, Fish, Recycle, Sun } from "lucide-react";
import SiteButton from "@/components/site/SiteButton";

const commitments = [
  { icon: Fish, title: "Dolphin-safe sourcing", detail: "Responsible sourcing helps protect marine life." },
  { icon: Recycle, title: "Less waste", detail: "Make better use of materials throughout production." },
  { icon: Sun, title: "Renewable energy", detail: "Solar power supports a more efficient operation." },
  { icon: Droplet, title: "Water stewardship", detail: "Reuse systems help conserve water at the facility." },
];

export default function HomeSustainability({ heading, text, imageUrl, imageAlt }: {
  heading: string; text: string; imageUrl: string; imageAlt: string;
}) {
  return <section id="sustainability" className="scroll-mt-24 bg-[#eaf3f7] py-10 sm:py-12 lg:py-16">
    <div className="mx-auto grid w-full max-w-[1500px] items-center gap-8 px-5 sm:px-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:px-16">
      <figure className="relative min-h-0 overflow-hidden rounded-[22px] bg-[#d5e8f1] lg:h-full lg:min-h-[480px]">
        <div className="relative aspect-[1.65] lg:absolute lg:inset-0 lg:aspect-auto">
          <Image src={imageUrl} alt={imageAlt} fill unoptimized sizes="(max-width: 1024px) 95vw, 55vw" className="object-cover" />
        </div>
      </figure>
      <div>
        <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#17678d]">
          <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-[#123c70] to-[#38bdf8]" />Sustainability
        </p>
        <h2 className="mt-4 text-[clamp(2.3rem,4.5vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.055em] text-[#12345c]">{heading}</h2>
        <p className="mt-4 text-base leading-[1.8] text-[#4d6072] sm:text-lg">{text}</p>
        <ul className="mt-6 grid border-t border-[#c3d8e3] sm:grid-cols-2 sm:gap-x-5">
          {commitments.map(({ icon: Icon, title, detail }) => <li key={title} className="flex gap-3 border-b border-[#c3d8e3] py-4">
            <Icon aria-hidden="true" size={21} strokeWidth={1.8} className="mt-0.5 shrink-0 text-[#197cae]" />
            <div>
              <h3 className="text-base font-semibold text-[#123c70]">{title}</h3>
              <p className="mt-1 text-sm leading-6 text-[#526477]">{detail}</p>
            </div>
          </li>)}
        </ul>
        <SiteButton href="/sustainability" variant="outline" className="mt-6">Our commitments</SiteButton>
      </div>
    </div>
  </section>;
}
