import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import CorporatePageHeader from "./CorporatePageHeader";
import SiteButton from "./SiteButton";
import type { CorporateSection } from "./CorporatePageContent";
import { ContactFooter, type FooterDetails } from "./home/ClosingSections";
import { qualityStandards } from "@/lib/quality-standards";

export default function QualityPageContent({ title, navigationLabel, excerpt, sections, footer }: {
  title: string;
  navigationLabel: string | null;
  excerpt: string | null;
  sections: CorporateSection[];
  footer: FooterDetails;
}) {
  const commitment = sections.find((section) => section.sectionKey === "quality-commitment");
  const paragraphs = (commitment?.body?.trim() || "Quality control systems work alongside automated production lines to keep every batch consistent.")
    .split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);
  const image = commitment?.imageUrl?.trim() || "/home/facility-3.jpg";
  const email = footer.email || "sales@isfc.om";

  return <main>
    <CorporatePageHeader title={title} navigationLabel={navigationLabel} excerpt={excerpt} />
    <section className="bg-white px-6 py-12 sm:px-10 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <p className="flex items-center gap-3 text-sm font-bold text-action-blue">
          <span aria-hidden="true" className="h-0.5 w-8 bg-gradient-to-r from-action-deep to-action-blue" />Quality standards
        </p>
        <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-action-deep sm:text-5xl">
          Standards we work to.
        </h2>
        <div className="mt-8 grid border-t border-border sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4">
          {qualityStandards.map(([name, detail]) => <article key={name} className="flex gap-3 border-b border-border py-5">
            <ShieldCheck aria-hidden="true" size={23} strokeWidth={1.8} className="mt-0.5 shrink-0 text-action-blue" />
            <div>
              <h3 className="text-lg font-semibold text-action-deep">{name}</h3>
              <p className="mt-1 text-sm leading-6 text-muted">{detail}</p>
            </div>
          </article>)}
        </div>
      </div>
    </section>
    <section className="bg-[#eaf3f7] px-6 py-12 sm:px-10 sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div>
          {commitment?.subheading?.trim() && <p className="mb-4 text-sm font-semibold text-action-blue">{commitment.subheading}</p>}
          <h2 className="text-3xl font-semibold leading-tight tracking-tight text-action-deep sm:text-5xl">
            {commitment?.heading?.trim() || "Controlled from intake to can"}
          </h2>
          {paragraphs.map((paragraph, index) => <p key={index} className="mt-4 text-base leading-8 text-foreground sm:text-lg">{paragraph}</p>)}
          <SiteButton href={`mailto:${email}?subject=${encodeURIComponent("Quality documentation request")}`} className="mt-6" arrow={false}>
            Request documentation
          </SiteButton>
        </div>
        <figure className="relative aspect-[1.35] overflow-hidden rounded-[22px] bg-surface-secondary">
          <Image src={image} alt={commitment?.imageAlt?.trim() || "Retort sterilisation equipment at the SIMAK facility"}
            fill unoptimized sizes="(max-width: 1024px) 90vw, 48vw" className="object-cover" />
        </figure>
      </div>
    </section>
    <ContactFooter details={footer} />
  </main>;
}
