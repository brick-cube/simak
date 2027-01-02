import { Suspense } from "react";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { io } from "next/cache";
import CorporatePageContent, { type CorporateSection } from "@/components/site/CorporatePageContent";
import CorporatePageHeader from "@/components/site/CorporatePageHeader";
import AboutPageContent from "@/components/site/AboutPageContent";
import FacilitiesPageContent from "@/components/site/FacilitiesPageContent";
import QualityPageContent from "@/components/site/QualityPageContent";
import SustainabilityPageContent from "@/components/site/SustainabilityPageContent";
import { db } from "@/prisma/db";

export function generateStaticParams() {
  return [
    "about",
    "facilities",
    "about-isfc",
    "facilities-capabilities",
    "quality",
    "quality-certifications",
    "sustainability",
    "careers",
    "contact",
  ].map((slug) => ({ slug }));
}

export default function CorporatePage(props: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<CorporatePageFallback />}>
      <CorporatePageData params={props.params} />
    </Suspense>
  );
}

async function CorporatePageData({ params }: Pick<PageProps<"/[slug]">, "params">) {
  await io();
  const { slug } = await params;
  if (slug === "about-isfc") redirect("/about");
  if (slug === "facilities-capabilities") redirect("/facilities");
  if (slug === "quality-certifications") permanentRedirect("/quality");
  const contentSlug = slug === "about" ? "about-isfc" : slug === "facilities" ? "facilities-capabilities" : slug === "quality" ? "quality-certifications" : slug;
  if (slug === "home") notFound();
  const page = await db.orm.public.Page.where({ slug: contentSlug, status: "PUBLISHED" })
    .include("sections", (sections) => sections.where({ isVisible: true }).orderBy((section) => section.sortOrder.asc()))
    .first();
  if (!page) notFound();
  if (contentSlug === "about-isfc") {
    const siteSettings = await db.orm.public.SiteSetting.all();
    const settings = Object.fromEntries(siteSettings.map((setting) => [setting.key, setting.value]));
    const profile = page.sections.find((section) => section.sectionKey === "company-profile");
    return <AboutPageContent title={page.title} navigationLabel={page.navigationLabel} excerpt={page.excerpt} profile={profile} marketCount={settings.export_markets || "19"} footer={{ company: settings.company_name || "International Sea Food Company (SAOC)", address: settings.contact_address || "Duqm, Sultanate of Oman", email: settings.contact_email || "sales@isfc.om", phone: settings.contact_phone || "+968 9138 4383", text: settings.footer_text }} />;
  }
  if (contentSlug === "facilities-capabilities") {
    const [facilityAssets, siteSettings] = await Promise.all([
      db.orm.public.MediaAsset.where({ category: "FACILITY", mediaType: "IMAGE" }).orderBy((asset) => asset.createdAt.desc()).all(),
      db.orm.public.SiteSetting.all(),
    ]);
    const settings = Object.fromEntries(siteSettings.map((setting) => [setting.key, setting.value]));
    const images = facilityAssets.map((asset) => ({ url: asset.url, altText: asset.altText || asset.title, title: asset.title }));
    const stats = { annual_cans: settings.annual_cans || "100M+", raw_fish_capacity: settings.raw_fish_capacity || "30,000 MT", facility_area: settings.facility_area || "85,000 m²", export_markets: settings.export_markets || "19" };
    return <FacilitiesPageContent title={page.title} navigationLabel={page.navigationLabel} excerpt={page.excerpt} stats={stats} images={images} footer={{ company: settings.company_name || "International Sea Food Company (SAOC)", address: settings.contact_address || "Duqm, Sultanate of Oman", email: settings.contact_email || "sales@isfc.om", phone: settings.contact_phone || "+968 9138 4383", text: settings.footer_text }} />;
  }
  if (contentSlug === "quality-certifications") {
    const siteSettings = await db.orm.public.SiteSetting.all();
    const settings = Object.fromEntries(siteSettings.map((setting) => [setting.key, setting.value]));
    return <QualityPageContent title={page.title} navigationLabel={page.navigationLabel} excerpt={page.excerpt}
      sections={page.sections} footer={{
        company: settings.company_name || "International Sea Food Company (SAOC)",
        address: settings.contact_address || "Duqm, Sultanate of Oman",
        email: settings.contact_email || "sales@isfc.om",
        phone: settings.contact_phone || "+968 9138 4383",
        text: settings.footer_text,
      }} />;
  }
  if (contentSlug === "sustainability") {
    const siteSettings = await db.orm.public.SiteSetting.all();
    const settings = Object.fromEntries(siteSettings.map((setting) => [setting.key, setting.value]));
    return <SustainabilityPageContent title={page.title} navigationLabel={page.navigationLabel} excerpt={page.excerpt}
      sections={page.sections} footer={{
        company: settings.company_name || "International Sea Food Company (SAOC)",
        address: settings.contact_address || "Duqm, Sultanate of Oman",
        email: settings.contact_email || "sales@isfc.om",
        phone: settings.contact_phone || "+968 9138 4383",
        text: settings.footer_text,
      }} />;
  }
  return <main><CorporatePageHeader title={page.title} navigationLabel={page.navigationLabel} excerpt={page.excerpt} /><CorporatePageContent sections={page.sections as CorporateSection[]} /></main>;
}

function CorporatePageFallback() {
  return (
    <main className="animate-pulse px-6 py-16 sm:px-10 lg:px-16" aria-hidden="true">
      <div className="mx-auto max-w-7xl">
        <div className="h-5 w-36 rounded bg-surface-secondary" />
        <div className="mt-8 h-16 max-w-xl rounded bg-surface-secondary" />
        <div className="mt-5 h-6 max-w-2xl rounded bg-surface-secondary" />
      </div>
    </main>
  );
}
