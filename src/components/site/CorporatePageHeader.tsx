import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";

export default function CorporatePageHeader({
  title,
  navigationLabel,
  excerpt,
  breadcrumbs,
  backLink,
}: {
  title: string;
  navigationLabel: string | null;
  excerpt: string | null;
  breadcrumbs?: { label: string; href?: string }[];
  backLink?: { label: string; href: string };
}) {
  const label = navigationLabel?.trim() || title;
  return (
    <header className="relative isolate overflow-hidden bg-hero-deep px-6 py-14 text-white sm:px-10 sm:py-20">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_12%,color-mix(in_srgb,var(--hero-blue)_72%,transparent),transparent_42%),linear-gradient(120deg,var(--hero-deep),var(--hero-navy))]" />
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex size-[58px] items-center justify-center rounded-2xl border border-hero-copy/20 bg-white/[0.07] text-accent-cyan">
          <Building2 size={26} strokeWidth={1.8} />
        </div>
        <nav
          aria-label="Breadcrumb"
          className="mb-5 flex flex-wrap items-center gap-2 text-sm text-hero-copy"
        >
          <Link href="/" className="transition hover:text-white">
            Home
          </Link>
          {(breadcrumbs ?? [{ label }]).map((crumb, index, all) => (
            <span key={index} className="contents">
              <span aria-hidden="true">/</span>
              {crumb.href ? <Link href={crumb.href} className="transition hover:text-white">{crumb.label}</Link> :
                <span aria-current={index === all.length - 1 ? "page" : undefined} className="text-white">{crumb.label}</span>}
            </span>
          ))}
        </nav>
        <h1 className="max-w-4xl text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl lg:text-6xl">
          {title}
        </h1>
        {excerpt?.trim() && (
          <p className="mt-6 max-w-3xl text-md leading-8 text-hero-copy sm:text-lg">
            {excerpt}
          </p>
        )}
        {backLink && (
          <Link href={backLink.href} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-2 text-sm font-semibold text-white transition-colors hover:border-white/60 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-cyan">
            <ArrowLeft size={17} aria-hidden="true" /> {backLink.label}
          </Link>
        )}
      </div>
    </header>
  );
}
