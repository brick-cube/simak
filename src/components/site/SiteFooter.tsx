import Image from "next/image";
import Link from "next/link";
import SiteButton from "./SiteButton";

export type FooterDetails = {
  company: string;
  address: string;
  email: string;
  phone: string;
  text?: string;
};

const explore = [
  ["About Us", "/about"], ["Facilities", "/facilities"], ["Products", "/products"],
  ["Quality", "/quality-certifications"], ["Sustainability", "/sustainability"],
];
const companyLinks = [["News", "/news-media"], ["Careers", "/careers"], ["Contact", "/contact"]];
const footerGroups = [{ title: "Explore", links: explore }, { title: "Company", links: companyLinks }];

export default function SiteFooter({ details, showCta = true }: { details: FooterDetails; showCta?: boolean }) {
  const phone = details.phone.replace(/[^+\d]/g, "");
  return <>
    {showCta && <section id="contact" className="scroll-mt-24 border-y border-[#d7e2e9] bg-[#edf5f9] px-5 py-14 sm:px-10 sm:py-20 lg:px-16">
      <div className="mx-auto flex max-w-[1372px] flex-col items-start justify-between gap-7 md:flex-row md:items-end">
        <div><p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#17678d]"><span className="h-px w-8 bg-[#238db8]" />Get in touch</p>
          <h2 className="mt-4 max-w-3xl text-[clamp(2.3rem,4.5vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.055em] text-[#12345c]">Looking for a private label partner?</h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#526477] sm:text-lg">Talk to our team about product formats and your market’s requirements.</p>
        </div>
        <SiteButton href="/contact" className="shrink-0">Start a conversation</SiteButton>
      </div>
    </section>}
    <footer className="bg-white px-5 pb-7 pt-12 text-[#12345c] sm:px-10 lg:px-16 lg:pt-16">
      <div className="mx-auto max-w-[1372px]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.7fr_1fr]">
          <div><Link href="/" aria-label="SIMAK home"><Image src="/logo.png" alt="SIMAK" width={210} height={70} className="h-14 w-auto object-contain" /></Link>
            <p className="mt-4 max-w-xs text-sm font-semibold">{details.company}</p><p className="mt-2 max-w-xs text-sm leading-6 text-[#526477]">{details.address}</p>
          </div>
          {footerGroups.map(({ title, links }) => <div key={title}>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#17678d]">{title}</h3>
            <ul className="mt-4 space-y-3">{links.map(([label, href]) => <li key={href}><Link href={href} className="text-sm font-medium text-[#526477] transition-colors hover:text-[#123c70]">{label}</Link></li>)}</ul>
          </div>)}
          <div><h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#17678d]">Contact</h3>
            <div className="mt-4 space-y-3 text-sm font-medium text-[#526477]"><p><a href={"mailto:" + details.email} className="break-all hover:text-[#123c70]">{details.email}</a></p>
            <p><a href={"tel:" + phone} className="hover:text-[#123c70]">{details.phone}</a></p></div>
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-[#d7e2e9] pt-5 text-xs text-[#607285] sm:flex-row sm:items-center">
          <p>{details.text || "© " + new Date().getFullYear() + " SIMAK, International Sea Food Company. All rights reserved."}</p>
          <Link href="/#home" className="font-semibold text-[#123c70] hover:underline">Back to top ↑</Link>
        </div>
      </div>
    </footer>
  </>;
}
