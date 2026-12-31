import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CompanySection({
  heading,
  paragraphs,
  imageUrl,
  imageAlt,
}: {
  heading: string;
  paragraphs: string[];
  imageUrl: string;
  imageAlt: string;
}) {
  return (
    <section
      id="about"
      className="scroll-mt-24 bg-surface-secondary px-6 py-16 sm:px-10 sm:py-20 lg:py-24"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-9 lg:grid-cols-2 lg:gap-[6.25rem]">
        <div className="relative min-h-[300px] overflow-hidden rounded-[1.15rem] bg-hero-navy sm:min-h-[400px] lg:min-h-[480px]">
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            unoptimized
            sizes="(max-width: 1024px) 90vw, 45vw"
            className="object-cover object-[center_70%]"
          />
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 648 516"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M555 -24 C512 76 447 147 360 211 C445 276 507 369 560 540"
              fill="none"
              stroke="var(--surface)"
              strokeWidth="38"
              strokeLinecap="round"
              opacity=".5"
            />
          </svg>
        </div>
        <div>
          <p className="mb-4 flex items-center gap-3 text-sm font-bold">
            <span className="h-0.5 w-8 bg-gradient-to-r from-action-deep to-action-blue" />
            <span className="bg-gradient-to-r from-action-deep to-action-blue bg-clip-text text-transparent">
              Our company
            </span>
          </p>
          <h2 className="max-w-md text-3xl font-medium leading-[1.12] tracking-[-0.035em] text-action-deep sm:text-4xl lg:text-5xl">
            {heading}
          </h2>
          {paragraphs.map((paragraph, index) => (
            <p
              key={`${index}-${paragraph.slice(0, 24)}`}
              className="mt-5 text-base leading-7 text-foreground sm:text-lg sm:leading-8"
            >
              {paragraph}
            </p>
          ))}
          <Link
            href="/about"
            className="mt-8 inline-flex h-[58px] min-w-[205px] items-center justify-center gap-3 rounded-full bg-gradient-to-r from-action-deep to-action-blue px-7 text-base font-semibold text-white transition hover:brightness-110"
          >
            About Simak <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
