import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function SectionHeading({
  kicker,
  title,
  text,
  href,
  linkText,
}: {
  kicker: string;
  title: string;
  text?: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="mb-9 flex flex-col gap-5 sm:mb-11 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-action-blue">
          {kicker}
        </p>
        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h2>
        {text && (
          <p className="mt-3 max-w-xl text-base leading-7 text-muted">{text}</p>
        )}
      </div>
      {href && linkText && (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-action-blue transition hover:text-action-hover"
        >
          {linkText} <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}
