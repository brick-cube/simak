"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Facilities", href: "/facilities" },
  { label: "Our Products", href: "/products" },
  { label: "Quality", href: "/quality-certifications" },
  { label: "Sustainability", href: "/sustainability" },
  { label: "News", href: "/news-media" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/contact" },
];

export default function SiteNavbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-navbar sticky top-[3px] z-50 border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-[82px] max-w-[1680px] items-center justify-between gap-5 px-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label="SIMAK home" className="shrink-0">
          <Image
            src="/logo.png"
            alt="SIMAK International Sea Food Company"
            width={250}
            height={84}
            priority
            className="h-[62px] w-auto object-contain"
          />
        </Link>

        <nav aria-label="Main navigation" className="hidden flex-1 items-center justify-center gap-5 xl:flex 2xl:gap-7">
          {links.map((link) => {
            const linkPath = link.href.split("#")[0];
            const active = !link.href.includes("#") && (pathname === (linkPath || "/") || (linkPath !== "/" && pathname.startsWith(`${linkPath}/`)));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative whitespace-nowrap py-3 text-[15px] font-medium transition-colors after:absolute after:inset-x-0 after:-bottom-[17px] after:h-0.5 after:origin-left after:scale-x-0 after:bg-action-deep after:transition-transform hover:text-action-deep hover:after:scale-x-100 ${active ? "text-action-deep after:scale-x-100" : "text-muted"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <Link href="/#contact" className="inline-flex h-14 items-center justify-center rounded-full bg-gradient-to-r from-action-deep to-action-blue px-8 text-base font-semibold text-white shadow-sm transition hover:brightness-110">
            Trade enquiry
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2 xl:hidden">
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-site-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex size-11 flex-col items-center justify-center gap-1.5 rounded-lg border border-border text-sidebar"
          >
            <span className={`h-0.5 w-5 bg-current transition-transform ${menuOpen ? "translate-y-2 rotate-45" : ""}`} />
            <span className={`h-0.5 w-5 bg-current transition-opacity ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`h-0.5 w-5 bg-current transition-transform ${menuOpen ? "-translate-y-2 -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      <div id="mobile-site-navigation" className={`overflow-hidden border-t border-slate-100 bg-white transition-[max-height,opacity] duration-200 xl:hidden ${menuOpen ? "max-h-[85vh] opacity-100" : "max-h-0 opacity-0"}`}>
        <nav aria-label="Mobile navigation" className="mx-auto flex max-w-[1680px] flex-col px-5 py-3 sm:px-8">
          {links.map((link) => {
            const linkPath = link.href.split("#")[0];
            const active = !link.href.includes("#") && (pathname === (linkPath || "/") || (linkPath !== "/" && pathname.startsWith(`${linkPath}/`)));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`border-b border-border px-1 py-3.5 text-sm font-medium last:border-0 ${active ? "text-action-deep" : "text-muted"}`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link href="/#contact" onClick={() => setMenuOpen(false)} className="mt-3 inline-flex h-12 items-center justify-center rounded-full bg-gradient-to-r from-action-deep to-action-blue px-6 text-sm font-semibold text-white">
            Trade enquiry
          </Link>
        </nav>
      </div>
    </header>
  );
}


