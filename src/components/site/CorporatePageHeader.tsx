import Link from "next/link";
import { Building2 } from "lucide-react";

export default function CorporatePageHeader({
  title,
  navigationLabel,
  excerpt,
}: {
  title: string;
  navigationLabel: string | null;
  excerpt: string | null;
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
          className="mb-5 flex items-center gap-2 text-sm text-hero-copy"
        >
          <Link href="/" className="transition hover:text-white">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-white">{label}</span>
        </nav>
        <h1 className="max-w-4xl text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl lg:text-6xl">
          {title}
        </h1>
        {excerpt?.trim() && (
          <p className="mt-6 max-w-3xl text-md leading-8 text-hero-copy sm:text-lg">
            {excerpt}
          </p>
        )}
      </div>
    </header>
  );
}
