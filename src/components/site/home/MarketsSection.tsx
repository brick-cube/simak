
import Image from "next/image";
import { ShieldCheck } from "lucide-react";

/* =========================================
   EXPORT MARKETS
========================================= */

const marketRegions = [
  {
    name: "Gulf (GCC)",
    countries: "Oman, UAE, Saudi Arabia, Qatar, Bahrain, Kuwait",
    color: "#347b82",
  },
  {
    name: "Levant",
    countries: "Jordan, Lebanon, Syria",
    color: "#d98266",
  },
  {
    name: "Wider Middle East",
    countries: "Iraq, Yemen, Türkiye",
    color: "#9575a8",
  },
  {
    name: "North Africa",
    countries: "Egypt, Libya",
    color: "#d2a24e",
  },
  {
    name: "Sub-Saharan Africa",
    countries: "Chad, Ghana, Senegal, Tanzania",
    color: "#489a76",
  },
  {
    name: "Europe",
    countries: "Germany",
    color: "#607b9e",
  },
];

export function MarketsSection({
  marketCount,
}: {
  marketCount: string;
}) {
  return (
    <section
      id="markets"
      className="
        scroll-mt-24 bg-[#edf6fc]
        px-6 py-16
        sm:px-10 sm:py-20
      "
    >
      <div className="
        mx-auto grid max-w-[1280px]
        items-center gap-10
        lg:grid-cols-[1.08fr_1fr]
        lg:gap-14
      ">

        {/* LEFT CONTENT */}

        <div>

          <p className="
            mb-4 flex items-center gap-3
            text-[15px] font-bold text-[#0876a5]
          ">
            <span className="
              h-[2px] w-8
              bg-gradient-to-r from-[#0876a5] to-[#35c9ed]
            " />
            Export markets
          </p>

          <h2 className="
            text-3xl font-bold leading-tight
            tracking-tight text-[#103d78]
            sm:text-[42px]
          ">
            From Duqm to {marketCount} markets
          </h2>

          <p className="
            mt-4 max-w-[570px]
            text-base leading-[1.8]
            text-[#303b49]
          ">
            Our location by the Arabian Sea gives direct access to global
            shipping routes.
          </p>

          {/* REGIONAL COUNTRY LIST */}

          <div className="mt-6">

            {marketRegions.map((region) => (
              <div
                key={region.name}
                className="
                  grid grid-cols-[12px_165px_1fr]
                  items-start gap-3
                  border-t border-[#d5e1e9]
                  py-[13px]
                  sm:grid-cols-[12px_170px_1fr]
                  sm:gap-3
                "
              >

                {/* REGION COLOR */}

                <span
                  className="mt-[3px] size-3 rounded-[3px]"
                  style={{ backgroundColor: region.color }}
                />

                {/* REGION NAME */}

                <strong className="
                  text-[13px] font-bold leading-5
                  text-[#202c39]
                  sm:text-sm
                ">
                  {region.name}
                </strong>

                {/* COUNTRIES */}

                <span className="
                  text-[13px] leading-[1.65]
                  text-[#384452]
                  sm:text-sm
                ">
                  {region.countries}
                </span>

              </div>
            ))}

          </div>

        </div>

        {/* RIGHT GEOGRAPHICAL MAP */}

        <div className="
          relative aspect-[1.17]
          w-full overflow-hidden
          rounded-[19px]
          border border-[#dce5eb]
          bg-[#e5edeb]
        ">

          <Image
            src="/home/markets.png"
            alt="SIMAK export markets across the Gulf, Middle East, Africa and Europe"
            fill
            priority
            sizes="(max-width: 1024px) 95vw, 46vw"
            className="object-cover object-center"
          />

        </div>

      </div>
    </section>
  );
}


/* =========================================
   QUALITY SECTION
========================================= */

const certifications = [
  ["Halal", "Halal certification"],
  ["HACCP", "Hazard analysis and critical control points"],
  ["ISO 22000", "Food safety management"],
  ["ISO 9001", "Quality management"],
  ["ISO 14001", "Environmental management"],
  ["ISO 45001", "Occupational health and safety"],
  ["US FDA", "Compliance"],
  ["EU", "Compliance"],
];

export function QualitySection() {
  return (
    <section
      id="quality"
      className="scroll-mt-24 bg-[#edf6fc] px-6 py-16 sm:px-10 sm:py-20"
    >
      <div className="mx-auto grid max-w-[1260px] overflow-hidden rounded-[28px] bg-white lg:grid-cols-[0.88fr_1.12fr]">
        <div className="relative flex min-h-[330px] flex-col justify-between overflow-hidden bg-[#082c61] p-8 text-white sm:p-11 lg:min-h-full">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-28 size-80 rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-16 size-56 rounded-full border border-white/10" />

          <div className="relative">
            <p className="mb-5 flex items-center gap-3 text-[15px] font-bold text-[#62d9f4]">
              <span className="h-[2px] w-8 bg-gradient-to-r from-[#0876a5] to-[#35c9ed]" />
              Quality
            </p>
            <h2 className="max-w-[440px] text-3xl font-bold leading-[1.12] tracking-tight sm:text-[42px]">
              Standards behind every can
            </h2>
            <p className="mt-5 max-w-[390px] text-base leading-[1.8] text-blue-100/80">
              Our quality framework brings food safety, product consistency and responsible operations together.
            </p>
          </div>

          <div className="relative mt-10 flex items-center gap-3 border-t border-white/15 pt-5 text-sm font-semibold text-blue-100">
            <ShieldCheck size={21} strokeWidth={1.8} className="text-[#35c9ed]" />
            <span>Quality systems across our operations</span>
          </div>
        </div>

        <div className="px-7 py-8 sm:px-10 sm:py-10 lg:px-12">
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.16em] text-[#0876a5]">Certifications & compliance</p>
          <p className="mb-6 max-w-[480px] text-sm leading-6 text-[#66717e]">
            The standards and requirements that guide our food safety and operations.
          </p>
          <div className="grid gap-x-8 sm:grid-cols-2">
            {certifications.map(([name, detail]) => (
              <article
                key={name}
                className="flex min-h-[88px] items-start gap-3 border-t border-[#d7e5ee] py-4"
              >
                <ShieldCheck size={19} strokeWidth={1.9} className="mt-0.5 shrink-0 text-[#0789bb]" />
                <div>
                  <h3 className="text-[17px] font-bold leading-tight text-[#103d78]">{name}</h3>
                  <p className="mt-1.5 text-[13px] leading-5 text-[#66717e]">{detail}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
