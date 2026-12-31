import Image from "next/image";
import { Globe2, Leaf, Lightbulb, Users } from "lucide-react";
import CorporatePageHeader from "@/components/site/CorporatePageHeader";
import { MarketsSection } from "@/components/site/home/MarketsSection";
import { TradeSection } from "@/components/site/home/CompanySections";
import {
  ContactFooter,
  type FooterDetails,
} from "@/components/site/home/ClosingSections";

type AboutSection = {
  heading: string | null;
  subheading: string | null;
  body: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
};

export default function AboutPageContent({
  title,
  navigationLabel,
  excerpt,
  profile,
  marketCount,
  footer,
}: {
  title: string;
  navigationLabel: string | null;
  excerpt: string | null;
  profile: AboutSection | undefined;
  marketCount: string;
  footer: FooterDetails;
}) {
  const profileCopy =
    profile?.body
      ?.split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean) ?? [];
  const cards = [
    {
      title: "Innovation",
      text: "Modern technology and thoughtful design deliver freshness, flavor and safety in each can.",
      icon: Lightbulb,
    },
    {
      title: "Sustainability",
      text: "Dolphin-safe fishing, zero-waste operations, solar-powered energy and recycled water systems.",
      icon: Leaf,
    },
    {
      title: "Global reach",
      text: "Placed by the Arabian Sea in Duqm for reliable delivery to global markets.",
      icon: Globe2,
    },
    {
      title: "Giving back",
      text: "Education, resources and development programs for local fishing communities.",
      icon: Users,
    },
  ];
  return (
    <main>
      <CorporatePageHeader
        title={title}
        navigationLabel={navigationLabel}
        excerpt={excerpt}
      />
      <section className="bg-background px-6 py-16 sm:px-10 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <div>
            <p className="mb-4 flex items-center gap-3 text-sm font-bold text-action-blue">
              <span className="h-0.5 w-8 bg-gradient-to-r from-action-deep to-action-blue" />
              {profile?.subheading?.trim() || "Who we are"}
            </p>
            <h2 className="max-w-xl text-4xl font-semibold leading-[1.12] tracking-tight text-action-deep sm:text-5xl">
              {profile?.heading?.trim() || "International Sea Food Company"}
            </h2>
            {profileCopy.length ? (
              profileCopy.map((paragraph, index) => (
                <p
                  key={index}
                  className="mt-5 max-w-2xl text-base leading-8 text-foreground sm:text-lg"
                >
                  {paragraph}
                </p>
              ))
            ) : (
              <p className="mt-5 max-w-2xl text-base leading-8 text-foreground sm:text-lg">
                Simak is our flagship canned seafood brand. We operate in the
                Fishery Zone of the Special Economic Zone of Duqm, specialising
                in tuna, sardine and mackerel for regional and international
                markets.
              </p>
            )}
          </div>
          <div className="relative min-h-[320px] overflow-hidden rounded-[1.2rem] bg-surface-secondary sm:min-h-[430px] lg:min-h-[540px]">
            {profile?.imageUrl?.trim() ? (
              <Image
                src={profile.imageUrl}
                alt={
                  profile.imageAlt?.trim() ||
                  profile.heading ||
                  "SIMAK seafood processing"
                }
                fill
                unoptimized
                sizes="(max-width: 1024px) 90vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center p-8 text-center text-sm text-muted">
                Add a company profile image in Admin → Corporate Pages → About
                ISFC.
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="bg-surface-secondary px-6 py-16 sm:px-10 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-4xl font-semibold tracking-tight text-action-deep sm:text-5xl">
            How we make an impact
          </h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(({ title: cardTitle, text, icon: Icon }) => (
              <article
                key={cardTitle}
                className="min-h-[285px] rounded-[22px] border border-border bg-surface p-7"
              >
                <span className="flex size-[70px] items-center justify-center rounded-[20px] border border-accent-cyan/30 bg-primary-light text-action-deep">
                  <Icon size={28} strokeWidth={1.9} />
                </span>
                <h3 className="mt-5 text-xl font-semibold text-foreground">
                  {cardTitle}
                </h3>
                <p className="mt-4 text-base leading-7 text-foreground">
                  {text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <MarketsSection marketCount={marketCount} />
      <TradeSection />
      <ContactFooter details={footer} />
    </main>
  );
}

