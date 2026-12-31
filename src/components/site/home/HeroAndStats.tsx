
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Globe2,
  ShieldCheck,
  Database,
  Fish,
  Ruler,
} from "lucide-react";
import { CountUp } from "./CountUp";

export type HomepageStats = {
  annual_cans: string;
  raw_fish_capacity: string;
  facility_area: string;
  export_markets: string;
};

const SECTION_BACKGROUND = "var(--primary-foreground)";

/* =========================================
   HERO SECTION
========================================= */

export function HeroSection() {
  return (
    <section
      id="home"
      className="home-hero relative isolate overflow-hidden bg-background"
    >
      <div className="
        home-hero-inner relative z-10 mx-auto grid w-full
        max-w-[1600px] items-center gap-10 px-6
        lg:min-h-[680px]
        lg:grid-cols-[1.08fr_0.92fr]
        lg:px-20
      ">

        {/* LEFT CONTENT */}

        <div className="relative z-10 max-w-[680px] pb-5 pt-12 lg:py-0">

          <div className="
            mb-7 inline-flex items-center gap-2
            rounded-full border border-white/20
            bg-white/[0.06] px-4 py-2
            text-xs font-medium text-white
          ">
            <span className="
              size-2 rounded-full bg-accent-cyan
              shadow-[0_0_12px_var(--accent-cyan)]
            " />
            Made in Oman · Duqm
          </div>

          <h1 className="
            text-3xl
            md:text-[clamp(3rem,5vw,4.5rem)]
            font-bold leading-[1.08]
            tracking-[-0.035em] text-white
          ">
            From Our Oceans
            <br />
            to{" "}
            <span className="
              bg-gradient-to-r
              from-[#d5f4ff] via-[#74d9f8] to-[#20bce9]
              bg-clip-text text-transparent
            ">
              Your Table
            </span>
          </h1>

          <p className="
            mt-5 max-w-[620px]
            text-base leading-[1.8]
            text-[#d5e5f5] sm:text-lg
          ">
            Premium canned tuna, sardine and mackerel, produced beside the
            Arabian Sea.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">

            <Link
              href="#products"
              className="
                inline-flex h-[50px] items-center gap-3
                rounded-full
                bg-gradient-to-r from-[#8ce3ff] to-[#26c7f1]
                px-7 text-sm font-semibold text-[#052044]
                shadow-lg transition-all duration-300
                hover:-translate-y-0.5 hover:brightness-110
              "
            >
              Explore products
              <ArrowRight size={17} />
            </Link>

            <Link
              href="#facilities"
              className="
                inline-flex h-[50px] items-center gap-3
                rounded-full border border-white/20
                bg-white/[0.06] px-7
                text-sm font-semibold text-white
                transition-all duration-300
                hover:bg-white/10
              "
            >
              <Building2 size={17} />
              See our facility
            </Link>

          </div>
        </div>

        {/* RIGHT HERO IMAGE */}

        <figure className="
          relative mx-auto w-full max-w-[435px]
          lg:translate-y-[-4px]
        ">

          <div className="
            hero-image-frame relative aspect-[0.87]
            w-full overflow-hidden bg-hero-blue
          ">

            <Image
              src="/home/hero-1.jpg"
              alt="SIMAK seafood products on the Omani coast"
              fill
              priority
              sizes="(max-width: 1024px) 90vw, 435px"
              className="object-cover object-center"
            />

            <div className="
              absolute inset-0
              bg-gradient-to-t
              from-[#03152f]/65 via-transparent to-transparent
            " />

          </div>

          <figcaption className="sr-only">
            SIMAK seafood products on the Omani coast.
          </figcaption>

          {/* 100M+ CANS */}

          <div className="
            hero-callout hero-callout-one
            absolute left-[-5%] top-[35%] z-10
            flex items-center gap-3
            rounded-2xl border border-white/15
            bg-[#071d3b]/95 px-4 py-3
            text-white shadow-xl backdrop-blur-xl
          ">
            <Database size={21} className="shrink-0 text-[#35c9f3]" />
            <div>
              <p className="text-sm font-bold">100M+ cans</p>
              <p className="text-xs text-[#b8cce1]">every year</p>
            </div>
          </div>

          {/* EXPORT MARKETS */}

          <div className="
            hero-callout hero-callout-two
            absolute right-[-4%] top-[10%] z-10
            flex items-center gap-3
            rounded-2xl border border-white/15
            bg-[#071d3b]/95 px-4 py-3
            text-white shadow-xl backdrop-blur-xl
          ">
            <Globe2 size={21} className="shrink-0 text-[#35c9f3]" />
            <div>
              <p className="text-sm font-bold">19 markets</p>
              <p className="text-xs text-[#b8cce1]">6 regions</p>
            </div>
          </div>

          {/* QUALITY */}

          <div className="
            hero-callout hero-callout-three
            absolute bottom-[-3%] right-0 z-10
            flex items-center gap-3
            rounded-2xl border border-white/15
            bg-[#071d3b]/95 px-4 py-3
            text-white shadow-xl backdrop-blur-xl
          ">
            <ShieldCheck size={21} className="shrink-0 text-[#35c9f3]" />
            <div>
              <p className="text-sm font-bold">Quality first</p>
              <p className="whitespace-nowrap text-xs text-[#b8cce1]">
                controlled production
              </p>
            </div>
          </div>

        </figure>
      </div>

      {/* =====================================
          REFINED ANIMATED OCEAN WAVE
      ===================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-x-0
          bottom-[-1px] z-0
          h-[81px] overflow-hidden
          sm:h-[91px]
        "
      >
        <svg
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <g>

            {/* First wave */}

            <path
              d="
                M0 70
                C180 70 300 50 480 66
                C660 82 780 86 960 66
                C1140 46 1260 70 1440 70
                L1440 100 L0 100 Z
              "
              fill={SECTION_BACKGROUND}
            />

            {/* Repeated wave for seamless animation */}

            <path
              d="
                M0 70
                C180 70 300 50 480 66
                C660 82 780 86 960 66
                C1140 46 1260 70 1440 70
                L1440 100 L0 100 Z
              "
              transform="translate(1440 0)"
              fill={SECTION_BACKGROUND}
            />

            <animateTransform
              attributeName="transform"
              type="translate"
              from="0 0"
              to="-1440 0"
              dur="14s"
              repeatCount="indefinite"
            />

          </g>
        </svg>
      </div>

    </section>
  );
}


/* =========================================
   STATS SECTION
========================================= */

export function StatsSection({
  values,
}: {
  values: HomepageStats;
}) {
  const stats = [
    {
      value: values.annual_cans,
      label: "cans produced per year",
      icon: Database,
    },
    {
      value: values.raw_fish_capacity,
      label: "raw fish intake capacity per year, up to",
      icon: Fish,
    },
    {
      value: values.facility_area,
      label: "facility in Duqm, Oman",
      icon: Ruler,
    },
    {
      value: values.export_markets,
      label: "markets across 6 regions",
      icon: Globe2,
    },
  ];

  const certifications = [
    "ISO 9001",
    "ISO 14001",
    "ISO 45001",
    "US FDA",
    "EU",
    "Halal",
    "HACCP",
    "ISO 22000",
  ];

  return (
    <section
      aria-label="SIMAK in numbers"
      className="
        stats-section relative z-10
        -mt-[58px] bg-transparent
        px-5 pb-0 sm:px-8
      "
    >

      {/* STATISTICS CARDS */}

      <div className="
        relative z-10 mx-auto grid
        max-w-[1035px]
        grid-cols-2 gap-3
        sm:gap-4
        lg:grid-cols-4 lg:gap-[14px]
      ">

        {stats.map(({ value, label, icon: Icon }) => (
          <div
            key={label}
            className="
              hero-stat min-h-[133px]
              rounded-[20px]
              border-0
              bg-white/70 p-4 backdrop-blur-sm
              shadow-[0_12px_30px_rgba(10,43,83,0.07)]
              sm:p-5
            "
          >

            <Icon
              size={19}
              strokeWidth={1.9}
              className="text-[#0789bb]"
            />

            <strong className="
              mt-4 block
              text-[clamp(1.5rem,2vw,1.9rem)]
              font-bold leading-none
              tracking-tight text-[#103d78]
            ">
              <CountUp value={value} />
            </strong>

            <span className="
              mt-2 block text-[10px]
              leading-4 text-[#65717e]
              sm:text-[11px]
            ">
              {label}
            </span>

          </div>
        ))}

      </div>

      {/* CERTIFICATION MARQUEE */}

      <div className="
        cert-carousel relative left-1/2
        mt-16 w-screen -translate-x-1/2
        overflow-hidden border-y border-[#e4edf3]
        bg-white py-[19px] text-[#103d78]
      ">

        <div className="cert-track">

          {[0, 1, 2].map((copy) => (
            <div
              key={copy}
              className="cert-group"
              aria-hidden={copy !== 0}
            >

              {certifications.map((name) => (
                <span
                  key={`${copy}-${name}`}
                  className="
                    inline-flex shrink-0
                    items-center gap-3 px-7
                    text-[15px] font-semibold
                  "
                >
                  <ShieldCheck
                    size={22}
                    strokeWidth={1.9}
                    className="text-[#103d78]"
                  />
                  {name}
                </span>
              ))}

            </div>
          ))}

        </div>
      </div>

    </section>
  );
}



