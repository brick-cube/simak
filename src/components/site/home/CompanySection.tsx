
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Anchor,
  Globe2,
} from "lucide-react";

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
      className="
        relative isolate
        scroll-mt-24
        overflow-hidden
        bg-[#eef6fc]
        px-5 py-14
        sm:px-8 sm:py-20
        lg:px-12 lg:py-24
      "
    >
      {/* Subtle background decoration */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -right-40 -top-40
          size-[480px]
          rounded-full
          border border-[#dceaf4]
        "
      />

      <div className="
        relative mx-auto
        grid max-w-[1320px]
        items-center
        gap-9
        lg:grid-cols-[1.02fr_0.98fr]
        lg:gap-16
        xl:gap-20
      ">

        {/* IMAGE SIDE */}

        <div className="
          relative
          order-1
          lg:order-1
        ">
          <div className="
            group relative
            aspect-[1.18]
            overflow-hidden
            rounded-[22px]
            bg-[#dcecf5]
            shadow-[0_18px_55px_rgba(16,61,120,0.10)]
            sm:rounded-[28px]
            lg:aspect-[0.98]
          ">
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              unoptimized
              sizes="(max-width: 1024px) 95vw, 48vw"
              className="
                object-cover
                object-[center_65%]
                transition-transform
                duration-700
                ease-out
                group-hover:scale-[1.035]
              "
            />

            {/* Image overlay */}
            <div className="
              absolute inset-0
              bg-gradient-to-t
              from-[#03152f]/55
              via-transparent
              to-transparent
            " />

            {/* Bottom image caption */}
            <div className="
              absolute bottom-0 left-0 right-0
              flex items-end justify-between
              gap-4
              p-5
              text-white
              sm:p-7
            ">
              <div>
                <p className="
                  text-[10px] font-bold
                  uppercase tracking-[0.2em]
                  text-[#8de6ff]
                ">
                  Made in Oman
                </p>
                <p className="
                  mt-1 text-lg
                  font-semibold
                  tracking-tight
                  sm:text-xl
                ">
                  From Duqm, to the world.
                </p>
              </div>

              <div className="
                flex size-11 shrink-0
                items-center justify-center
                rounded-full
                border border-white/30
                bg-white/10
                backdrop-blur-md
              ">
                <Anchor size={20} />
              </div>
            </div>
          </div>

          {/* Floating location badge */}
          <div className="
            absolute -right-2 top-5
            flex items-center gap-2.5
            rounded-xl
            border border-white/70
            bg-white/95
            px-3 py-2.5
            shadow-lg
            sm:-right-4 sm:top-8 sm:px-4
          ">
            <Globe2
              size={19}
              className="text-[#0789bb]"
            />
            <div>
              <p className="
                text-xs font-bold
                text-[#103d78]
              ">
                Global reach
              </p>
              <p className="
                text-[10px]
                text-[#64748b]
              ">
                International seafood
              </p>
            </div>
          </div>

          {/* Decorative accent */}
          <div className="
            absolute -bottom-3 -left-3
            -z-10
            h-24 w-24
            rounded-bl-[30px]
            border-b-[3px]
            border-l-[3px]
            border-[#35c9ed]/50
          " />
        </div>

        {/* CONTENT SIDE */}

        <div className="
          order-2
          lg:order-2
          lg:py-5
        ">
          {/* Eyebrow */}
          <p className="
            mb-4
            flex items-center gap-3
            text-sm font-bold
            text-[#0876a5]
          ">
            <span className="
              h-[2px] w-9
              rounded-full
              bg-gradient-to-r
              from-[#0876a5]
              to-[#35c9ed]
            " />
            Our company
          </p>

          {/* Heading */}
          <h2 className="
            max-w-[620px]
            text-[clamp(2.1rem,3.5vw,3.5rem)]
            font-semibold
            leading-[1.1]
            tracking-[-0.045em]
            text-[#103d78]
          ">
            {heading}
          </h2>

          {/* Description */}
          <div className="
            mt-5
            max-w-[590px]
            space-y-4
          ">
            {paragraphs.map((paragraph, index) => (
              <p
                key={`${index}-${paragraph.slice(0, 24)}`}
                className="
                  text-sm
                  leading-7
                  text-[#596777]
                  sm:text-base
                  sm:leading-[1.85]
                "
              >
                {paragraph}
              </p>
            ))}
          </div>

          {/* Small brand information */}
          <div className="
            mt-7
            flex flex-wrap
            items-center gap-x-7 gap-y-3
            border-t border-[#d7e5ef]
            pt-5
          ">
            <div>
              <p className="
                text-xl font-bold
                tracking-tight
                text-[#103d78]
              ">
                Oman
              </p>
              <p className="
                mt-0.5 text-[11px]
                text-[#718096]
              ">
                Our home
              </p>
            </div>

            <div className="
              h-9 w-px
              bg-[#d7e5ef]
            " />

            <div>
              <p className="
                text-xl font-bold
                tracking-tight
                text-[#103d78]
              ">
                Seafood
              </p>
              <p className="
                mt-0.5 text-[11px]
                text-[#718096]
              ">
                Our speciality
              </p>
            </div>
          </div>

          {/* CTA */}
          <Link
            href="/about"
            className="
              group
              mt-8
              inline-flex
              h-[48px]
              items-center
              justify-center
              gap-3
              rounded-full
              bg-[#063c7f]
              px-6
              text-sm
              font-semibold
              text-white
              shadow-[0_8px_20px_rgba(6,60,127,0.13)]
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:bg-[#0868bd]
              hover:shadow-[0_12px_25px_rgba(6,60,127,0.18)]
            "
          >
            Discover our company

            <ArrowRight
              size={17}
              className="
                transition-transform
                duration-300
                group-hover:translate-x-1
              "
            />
          </Link>
        </div>
      </div>
    </section>
  );
}