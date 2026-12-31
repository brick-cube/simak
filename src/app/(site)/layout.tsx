import { Suspense } from "react";
import ScrollProgress from "@/components/site/ScrollProgress";
import SiteNavbar from "@/components/site/SiteNavbar";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-screen flex-1 bg-white font-sans">
      <ScrollProgress />
      <Suspense fallback={<header className="min-h-[82px] border-b border-slate-200 bg-white" aria-hidden="true" />}>
        <SiteNavbar />
      </Suspense>
      {children}
    </div>
  );
}
