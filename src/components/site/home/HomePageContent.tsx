import { io } from "next/cache";
import HomeRangeExplorer from "./HomeRangeExplorer";
import { StatsSection, type HomepageStats } from "./HeroAndStats";
import type { FacilityImage } from "./CompanySections";
import { HomeCompany, HomeTrade, HomeFacility, HomeQuality, HomeClosing } from "./HomeEditorial";
import HomeSustainability from "./HomeSustainability";
import HomeProcess from "./HomeProcess";
import MarketsMap from "./markets-preview/MarketsMap";
import { ContactFooter } from "./ClosingSections";
import { db } from "@/prisma/db";
import { getPublicProductRanges } from "@/lib/site-products";

export async function HomePageContent() {
  await io();
  const [
    ranges,
    homePage,
    sustainabilityPage,
    siteSettings,
    facilityAssets,
    sustainabilityAssets,
  ] = await Promise.all([
    getPublicProductRanges(),
    db.orm.public.Page.where({ slug: "home", status: "PUBLISHED" })
      .include("sections", (sections) =>
        sections
          .where({ isVisible: true })
          .orderBy((section) => section.sortOrder.asc()),
      )
      .first(),
    db.orm.public.Page.where({ slug: "sustainability", status: "PUBLISHED" })
      .include("sections", (sections) =>
        sections
          .where({ isVisible: true })
          .orderBy((section) => section.sortOrder.asc()),
      )
      .first(),
    db.orm.public.SiteSetting.all(),
    db.orm.public.MediaAsset.where({ category: "FACILITY", mediaType: "IMAGE" })
      .orderBy((asset) => asset.createdAt.desc())
      .limit(3)
      .all(),
    db.orm.public.MediaAsset.where({
      category: "SUSTAINABILITY",
      mediaType: "IMAGE",
    })
      .orderBy((asset) => asset.createdAt.desc())
      .limit(1)
      .all(),
  ]);

  const homeSections = homePage?.sections ?? [];
  const companyIntro = homeSections.find(
    (section) => section.sectionKey === "home-introduction",
  );
  const companyCopy = companyIntro?.body?.trim()
    ? companyIntro.body
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
    : [
        "SIMAK is the flagship brand of International Sea Food Company, based in the Fishery Zone of the Special Economic Zone of Duqm.",
        "We source from the Sea of Oman, the Indian Ocean and international suppliers.",
      ];
  const companyImage = companyIntro?.imageUrl?.trim() || "/home/about.jpg";
  const settings = Object.fromEntries(
    siteSettings.map((setting) => [setting.key, setting.value]),
  );
  const stats: HomepageStats = {
    annual_cans: settings.annual_cans || "52M+",
    raw_fish_capacity: settings.raw_fish_capacity || "15,622 MT",
    facility_area: settings.facility_area || "85,000 m²",
    export_markets: settings.export_markets || "19",
  };
  const facilityImages: FacilityImage[] = facilityAssets.map((asset) => ({ url: asset.url, altText: asset.altText || asset.title, title: asset.title }));
  const sustainabilityIntro = sustainabilityPage?.sections.find(
    (section) => section.sectionKey === "sustainability-introduction",
  );
  const homeSustainability = homeSections.find(
    (section) => section.sectionKey === "home-sustainability",
  );
  const sustainabilityAsset = sustainabilityAssets[0];
  const footer = {
    company: settings.company_name || "International Sea Food Company (SAOC)",
    address: settings.contact_address || "Duqm, Sultanate of Oman",
    email: settings.contact_email || "sales@isfc.om",
    phone: settings.contact_phone || "+968 9138 4383",
    text: settings.footer_text,
  };

  return (
    <>
      <StatsSection values={stats} />
      <HomeRangeExplorer ranges={ranges} />
      <HomeCompany
        heading={companyIntro?.heading?.trim() || "The future of seafood starts with the ocean"}
        paragraphs={companyCopy}
        imageUrl={companyImage}
        imageAlt={companyIntro?.imageAlt?.trim() || "Seafood products and the coast near Duqm, Oman"}
      />
      <HomeProcess />
      <HomeTrade />
      <HomeFacility images={facilityImages} />
      <HomeSustainability
        heading={homeSustainability?.heading?.trim() || sustainabilityIntro?.heading?.trim() || "Protecting what feeds us"}
        text={homeSustainability?.body?.trim() || sustainabilityIntro?.body?.trim() || "We work to protect marine life and make better use of the resources that sustain our operations."}
        imageUrl={homeSustainability?.imageUrl || sustainabilityAsset?.url || sustainabilityIntro?.imageUrl || "/home/sustainability.jpg"}
        imageAlt={homeSustainability?.imageAlt || sustainabilityAsset?.altText || sustainabilityAsset?.title || sustainabilityIntro?.imageAlt || "Sustainability at SIMAK"}
      />
      <div id="markets" className="scroll-mt-24"><MarketsMap /></div>
      <HomeQuality />
      <HomeClosing />
      <ContactFooter details={footer} />
    </>
  );
}




