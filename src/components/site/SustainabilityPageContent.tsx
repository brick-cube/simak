import Image from "next/image";
import CorporatePageHeader from "./CorporatePageHeader";
import type { CorporateSection } from "./CorporatePageContent";
import { ContactFooter, type FooterDetails } from "./home/ClosingSections";

const commitments = [
  ["Dolphin-safe fishing", "Responsible sourcing that protects marine life."],
  ["Zero-waste operations", "Making full use of what we bring in."],
  ["Solar-powered energy", "Drawing on the sun to power our work."],
  ["Recycled water", "Systems that reuse water in operations."],
];

export default function SustainabilityPageContent({ title, navigationLabel, excerpt, sections, footer }: {
  title: string;
  navigationLabel: string | null;
  excerpt: string | null;
  sections: CorporateSection[];
  footer: FooterDetails;
}) {
  const givingBack = sections.find((section) => section.sectionKey === "sustainability-giving-back");
  const paragraphs = (givingBack?.body?.trim() || "We create lasting value for local fishing communities through education, resources and sustainable development programs.")
    .split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  const image = givingBack?.imageUrl?.trim() || "/home/about.jpg";

  return <main>
    <CorporatePageHeader title={title} navigationLabel={navigationLabel} excerpt={excerpt} />
    <section aria-label="Sustainability commitments" className="bg-[#f3f7f9] px-6 py-12 sm:px-10 sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-7xl gap-x-6 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
        {commitments.map(([heading, detail]) => <article key={heading}
          className="border-t-2 border-action-deep pt-5">
          <h2 className="text-xl font-semibold leading-tight text-foreground sm:text-2xl">{heading}</h2>
          <p className="mt-3 text-base leading-7 text-foreground sm:text-lg">{detail}</p>
        </article>)}
      </div>
    </section>
    <section className="bg-[#eaf3f7] px-6 py-12 sm:px-10 sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <figure className="relative aspect-[1.25] overflow-hidden rounded-[22px] bg-surface-secondary">
          <Image src={image} alt={givingBack?.imageAlt?.trim() || "Seafood served beside the coast"}
            fill unoptimized sizes="(max-width: 1024px) 90vw, 48vw" className="object-cover" />
        </figure>
        <div>
          {givingBack?.subheading?.trim() && <p className="mb-4 text-sm font-semibold text-action-blue">{givingBack.subheading}</p>}
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-action-deep sm:text-5xl">
            {givingBack?.heading?.trim() || "Giving back"}
          </h2>
          {paragraphs.map((paragraph, index) => <p key={index} className="mt-4 text-base leading-8 text-foreground sm:text-lg">{paragraph}</p>)}
        </div>
      </div>
    </section>
    <ContactFooter details={footer} />
  </main>;
}
