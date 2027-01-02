import SiteButton from "@/components/site/SiteButton";
import styles from "./HomeProcess.module.css";

const steps = [
  ["Sourcing", "Fish comes from local waters and international suppliers."],
  ["Intake checks", "Incoming fish is inspected before it enters the processing line."],
  ["Preparation", "Fish is cleaned, cut and sorted for the intended product."],
  ["Cooking", "The fish is cooked and trimmed to prepare the portions for packing."],
  ["Filling and sealing", "Cans are filled with seafood and the selected oil, brine or sauce, then sealed."],
  ["Sterilisation", "Sealed cans undergo retort processing for shelf stability."],
  ["Labelling", "Finished cans receive SIMAK or private-label packaging."],
  ["Dispatch", "Packed products are prepared for shipment from Duqm to export markets."],
];

export default function HomeProcess() {
  return <section id="process" className="home-blue-grid scroll-mt-24 py-10 sm:py-12 lg:py-16">
    <div className="mx-auto grid w-full max-w-[1500px] gap-8 px-5 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-16">
      <div>
        <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#17678d]">
          <span aria-hidden="true" className={styles.accent + " h-px w-8"} />Ocean to table
        </p>
        <h2 className="mt-5 max-w-lg text-[clamp(2.3rem,4.5vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.055em] text-[#12345c]">The journey of every can.</h2>
        <p className="mt-5 max-w-md text-base leading-[1.8] text-[#4d6072] sm:text-lg">
          Follow SIMAK seafood through the Duqm facility, from the first intake checks to cans ready for export.
        </p>
        <ProcessIllustration />
        <SiteButton href="/facilities" variant="outline" className="mt-4">Explore the facility</SiteButton>
      </div>
      <ol className="grid content-start border-t border-[#cbdbe4] sm:grid-cols-2 sm:gap-x-8">
        {steps.map(([title, detail], index) => <li key={title} className="flex gap-4 border-b border-[#cbdbe4] py-5">
          <span className={styles.number + " pt-1 text-xs font-bold tracking-wider text-[#197cae]"} style={{ animationDelay: `${index * 1.4}s` }}>
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <h3 className="text-lg font-semibold text-[#12345c]">{title}</h3>
            <p className="mt-1 text-sm leading-6 text-[#526477] sm:text-base">{detail}</p>
          </div>
        </li>)}
      </ol>
    </div>
  </section>;
}

function ProcessIllustration() {
  return <div className={styles.illustration} aria-hidden="true">
    <svg viewBox="0 0 380 158" fill="none" focusable="false">
      <defs>
        <clipPath id="process-belt-clip"><rect x="8" y="25" width="154" height="65" /></clipPath>
      </defs>
      {/* Conveyor and cans */}
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="10" y="91" width="154" height="13" rx="6.5" />
        {[23, 45, 67, 89, 111, 133, 153].map((x) => <circle key={x} cx={x} cy="97.5" r="3" />)}
        <path d="M28 104v15m117-15v15M18 119h136" />
        <g clipPath="url(#process-belt-clip)">
          {[0, 1, 2, 3].map((index) => <g key={index} className={styles.can} style={{ animationDelay: `-${index * 1.5}s` }}>
            <path d="M0 54v29c0 6 23 6 23 0V54" fill="#e3f1f7" />
            <ellipse cx="11.5" cy="54" rx="11.5" ry="4.5" fill="#f3f8fb" />
            <path d="M0 65c6 4 17 4 23 0M0 76c6 4 17 4 23 0" />
          </g>)}
        </g>
        {/* Packing carton */}
        <path d="M162 63l24-10 25 10-25 11-24-11Zm0 0v31l24 12 25-12V63m-25 11v32M174 58l25 11" fill="#e3f1f7" />
        <path d="M162 63l24 11 25-11m-25 11v32" />
        <path d="M216 54c25-23 51-21 70-2" strokeDasharray="3 5" className={styles.route} />
        <path d="m279 51 7 2-1-7" />
        <g className={styles.parcel}>
          <path d="M211 48l6-3 6 3-6 3-6-3Zm0 0v7l6 3 6-3v-7m-6 3v7" fill="#e3f1f7" />
        </g>
        {/* Cargo ship */}
        <g className={styles.ship}>
          <path d="M268 98h101l-13 16h-72l-16-16Z" fill="#d7eaf3" />
          <path d="M280 98V82h17v16m-11-16v-8h7v8m9 16V86h18v12m3 0V86h18v12m3 0V86h15v12" />
          <path d="M284 87h8m-8 5h8m13 0h10m13 0h8" />
        </g>
        <g className={styles.water}>
          <path d="M246 122q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0M246 134q8-6 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0" />
        </g>
      </g>
    </svg>
  </div>;
}
