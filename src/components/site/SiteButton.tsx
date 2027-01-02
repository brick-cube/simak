import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type SiteButtonProps = {
  children: ReactNode;
  variant?: "primary" | "outline" | "light" | "onImage";
  arrow?: boolean;
  className?: string;
  onNavigate?: () => void;
} & (
  | { href: string; onClick?: never }
  | { href?: never; onClick?: ButtonHTMLAttributes<HTMLButtonElement>["onClick"] }
);

const variants = {
  primary: "border-[#123c70] bg-[#123c70] text-white hover:border-[#075a9b] hover:bg-[#075a9b]",
  outline: "border-[#cbd7e1] bg-white text-[#123c70] hover:border-[#123c70] hover:bg-[#f2f7fb]",
  light: "border-white bg-white text-[#123c70] hover:border-[#e1f3ff] hover:bg-[#e1f3ff]",
  onImage: "border-white/20 bg-[#123c70]/45 text-white hover:border-white/60 hover:bg-[#123c70]",
};

export default function SiteButton({
  children, variant = "primary", arrow = true, className = "", href, onClick, onNavigate,
}: SiteButtonProps) {
  const styles = "group inline-flex min-h-12 items-center justify-center gap-3 rounded-full border px-6 py-3 text-sm font-semibold leading-none transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0876a5] " + variants[variant] + " " + className;
  const content = <>{children}{arrow && <ArrowUpRight size={17} strokeWidth={1.8} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}</>;
  return href
    ? <Link href={href} onClick={onNavigate} className={styles}>{content}</Link>
    : <button type="button" onClick={onClick} className={styles}>{content}</button>;
}
