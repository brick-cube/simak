"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import SiteButton from "./SiteButton";

const links = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Facilities", href: "/facilities" },
  { label: "Products", href: "/products" },
  { label: "Quality", href: "/quality-certifications" },
  { label: "Sustainability", href: "/sustainability" },
  { label: "News", href: "/news-media" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

export default function SiteNavbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="site-navbar sticky top-[3px] z-50 border-b border-[#e1e8ee] bg-white">
      <div className="mx-auto flex min-h-[76px] max-w-[1600px] items-center justify-between gap-5 px-5 sm:px-10 lg:px-16">
        <Link href="/" aria-label="SIMAK home" className="shrink-0">
          <Image src="/logo.png" alt="SIMAK International Sea Food Company" width={250} height={84} priority className="h-[54px] w-auto object-contain" />
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-5 xl:flex 2xl:gap-8">
          {links.map(({ label, href }) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
              className={"relative whitespace-nowrap py-6 text-[14px] font-semibold transition-colors hover:text-[#123c70] " + (isActive(href) ? "text-[#123c70] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-[#197cae]" : "text-[#526477]")}>
              {label}
            </Link>
          ))}
        </nav>
        <SiteButton href="/contact" className="hidden shrink-0 xl:inline-flex">Trade enquiry</SiteButton>
        <button type="button" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} aria-controls="mobile-site-navigation"
          onClick={() => setMenuOpen(!menuOpen)} className="flex size-11 items-center justify-center rounded-full border border-[#cbd7e1] text-[#123c70] xl:hidden">
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>
      {menuOpen && <nav id="mobile-site-navigation" aria-label="Mobile navigation" className="flex max-h-[80vh] flex-col overflow-y-auto border-t border-[#e1e8ee] bg-white px-5 pb-5 xl:hidden">
        {links.map(({ label, href }) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={isActive(href) ? "page" : undefined}
          className={"border-b border-[#e1e8ee] py-3 text-sm font-semibold " + (isActive(href) ? "text-[#123c70]" : "text-[#526477]")}>{label}</Link>)}
        <SiteButton href="/contact" onNavigate={() => setMenuOpen(false)} className="mt-4 self-start">Trade enquiry</SiteButton>
      </nav>}
    </header>
  );
}


