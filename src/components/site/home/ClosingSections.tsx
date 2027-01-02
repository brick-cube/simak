
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Leaf,
  Mail,
  Play,
  Users,
} from "lucide-react";

/* =========================================
   INVESTOR RELATIONS
========================================= */

export function InvestorSection() {
  const points = [
    {
      icon: Leaf,
      title: "Stewardship",
      description:
        "Promoting sustainability and responsible ocean stewardship.",
    },
    {
      icon: BarChart3,
      title: "Efficiency",
      description:
        "Investing in technology to enhance efficiency.",
    },
    {
      icon: Users,
      title: "Growth",
      description:
        "Expanding global presence while empowering local communities.",
    },
  ];

  return (
    <section
      id="investors"
      className="
        relative isolate overflow-hidden
        scroll-mt-24
        bg-[#03142f]
        px-6 py-16
        text-white
        sm:px-10 sm:py-20
      "
    >
      {/* BACKGROUND EFFECTS */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage: `
            radial-gradient(
              ellipse at 88% 0%,
              rgba(0, 105, 177, 0.38),
              transparent 48%
            ),
            radial-gradient(
              ellipse at 0% 100%,
              rgba(0, 65, 130, 0.35),
              transparent 45%
            ),
            linear-gradient(
              rgba(160, 205, 240, 0.055) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(160, 205, 240, 0.055) 1px,
              transparent 1px
            )
          `,
          backgroundSize:
            "auto, auto, 56px 56px, 56px 56px",
        }}
      />

      <div className="mx-auto max-w-[1240px]">

        {/* SECTION HEADING */}

        <p className="
          mb-3 flex items-center gap-3
          text-sm font-bold
          text-[#35c9f3]
        ">
          <span className="h-[2px] w-7 bg-[#35c9f3]" />
          Investor relations
        </p>

        <h2 className="
          text-3xl font-bold
          leading-tight tracking-tight
          text-white
          sm:text-[42px]
        ">
          Building trust, delivering value
        </h2>

        <p className="
          mt-4 text-sm leading-7
          text-[#d0e0f0]
          sm:text-base
        ">
          Long-term value through transparency, innovation and sustainable growth.
        </p>

        {/* INVESTOR CARDS */}

        <div className="
          mt-10 grid gap-5
          md:grid-cols-3
        ">

          {points.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="
                min-h-[230px]
                rounded-[22px]
                border border-[#7895b5]/30
                bg-white/5
                p-7
                transition-all duration-300
                hover:border-[#35c9f3]/40
                hover:bg-white/[0.11]
              "
            >

              {/* ICON */}

              <div className="
                flex size-14 items-center justify-center
                rounded-2xl
                border border-[#8acbe8]/20
                bg-[#8acbe8]/10
                text-[#35c9f3]
              ">
                <Icon size={23} strokeWidth={1.9} />
              </div>

              {/* CONTENT */}

              <h3 className="
                mt-5 text-[21px]
                font-bold text-white
              ">
                {title}
              </h3>

              <p className="
                mt-3 max-w-[310px]
                text-base leading-[1.75]
                text-[#d0e0f0]
              ">
                {description}
              </p>

            </article>
          ))}

        </div>

        {/* CONTACT BUTTON */}

        <Link
          href="/contact"
          className="
            mt-7 inline-flex h-[50px]
            items-center justify-center gap-3
            rounded-full
            bg-gradient-to-r from-[#8ce3ff] to-[#26c7f1]
            px-7
            text-sm font-bold text-[#052044]
            shadow-lg shadow-black/10
            transition-all duration-300
            hover:-translate-y-0.5
            hover:brightness-110
          "
        >
          Contact investor relations
          <ArrowRight size={17} />
        </Link>

      </div>
    </section>
  );
}


/* =========================================
   QUESTIONS / FAQ
========================================= */

export function QuestionsSection() {
  const questions = [
    [
      "What do you produce?",
      "Canned tuna, sardine and mackerel. Sardine, skipjack and yellowfin ranges are shown on this site.",
    ],
    [
      "Where is the facility?",
      "Our seafood processing facility is in the Fishery Zone of the Special Economic Zone of Duqm, Oman.",
    ],
    [
      "Do you offer private label?",
      "Yes. We can discuss product formats and packaging for your brand and market requirements.",
    ],
    [
      "Where do you export?",
      "We serve markets across the Gulf, wider Middle East, Africa and Europe.",
    ],
  ] as const;

  return (
    <section
      id="questions"
      className="
        scroll-mt-24
        bg-[#edf6fc]
        px-6 py-16
        sm:px-10 sm:py-20
      "
    >
      <div className="
        mx-auto grid max-w-[1240px]
        items-start gap-10
        lg:grid-cols-[1.08fr_1fr]
        lg:gap-16
      ">

        {/* LEFT CONTENT */}

        <div>

          <p className="
            mb-3 flex items-center gap-3
            text-sm font-bold
            text-[#0876a5]
          ">
            <span className="h-[2px] w-7 bg-gradient-to-r from-[#0876a5] to-[#35c9ed]" />
            Questions
          </p>

          <h2 className="
            text-3xl font-bold
            leading-tight tracking-tight
            text-[#103d78]
            sm:text-[42px]
          ">
            What buyers ask us
          </h2>

          <p className="
            mt-4 text-base leading-7
            text-[#303b49]
          ">
            Need something else? Our team is one message away.
          </p>

          <Link
            href="/contact"
            className="
              mt-5 inline-flex h-[50px]
              items-center justify-center gap-3
              rounded-full
              bg-gradient-to-r from-[#073c80] to-[#0875c9]
              px-7
              text-sm font-bold text-white
              shadow-sm
              transition-all duration-300
              hover:-translate-y-0.5
              hover:brightness-110
            "
          >
            <Mail size={17} />
            Ask a question
          </Link>

        </div>

        {/* RIGHT ACCORDION */}

        <div className="flex flex-col gap-3">

          {questions.map(([question, answer], index) => (
            <details
              key={question}
              open={index === 0}
              className="
                group
                rounded-[16px]
                border border-[#d2e1ee]
                bg-white
                px-[21px] py-[19px]
                shadow-none
                transition-all duration-300
                open:shadow-none
              "
            >

              <summary className="flex cursor-pointer list-none items-center gap-2.5 text-[15px] font-bold leading-6 text-[#103d78] transition-colors hover:text-[#0876a5] [&::-webkit-details-marker]:hidden">
                <Play size={13} className="shrink-0 fill-current transition-transform duration-200 group-open:rotate-90" />
                {question}
              </summary>

              <p className="
                mt-5
                text-[15px] leading-[1.8]
                text-[#303b49]
              ">
                {answer}
              </p>

            </details>
          ))}

        </div>

      </div>
    </section>
  );
}


/* =========================================
   FOOTER TYPES
========================================= */

export type FooterDetails = {
  company: string;
  address: string;
  email: string;
  phone: string;
  text?: string;
};


/* =========================================
   CONTACT CTA + FOOTER
========================================= */

export { default as ContactFooter } from "@/components/site/SiteFooter";



