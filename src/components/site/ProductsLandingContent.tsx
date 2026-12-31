import { io } from "next/cache";
import CorporatePageHeader from "@/components/site/CorporatePageHeader";
import { ContactFooter, type FooterDetails } from "@/components/site/home/ClosingSections";
import ProductExplorer from "@/components/site/home/ProductExplorer";
import { TradeSection } from "@/components/site/home/CompanySections";
import ProductRangeCards from "@/components/site/ProductRangeCards";
import { getPublicProductRanges } from "@/lib/site-products";
import { db } from "@/prisma/db";

export default async function ProductsLandingContent() {
  await io();
  const [ranges, siteSettings, page] = await Promise.all([
    getPublicProductRanges(),
    db.orm.public.SiteSetting.all(),
    db.orm.public.Page.where({ slug: "products", status: "PUBLISHED" })
      .include("sections", (sections) =>
        sections.where({ isVisible: true }).orderBy((section) => section.sortOrder.asc()),
      )
      .first(),
  ]);
  const settings = Object.fromEntries(
    siteSettings.map((setting) => [setting.key, setting.value]),
  );
  const footer: FooterDetails = {
    company: settings.company_name || "International Sea Food Company (SAOC)",
    address: settings.contact_address || "Duqm, Sultanate of Oman",
    email: settings.contact_email || "sales@isfc.om",
    phone: settings.contact_phone || "+968 9138 4383",
    text: settings.footer_text,
  };
  const introduction = page?.sections.find(
    (section) => section.sectionKey === "products-introduction",
  );

  return (
    <main>
      <CorporatePageHeader
        title={page?.title || "Our Products"}
        navigationLabel={page?.navigationLabel || "Our Products"}
        excerpt={page?.excerpt || "Discover SIMAK seafood ranges, made in Duqm for tables around the world."}
      />

      <section className="bg-background px-6 py-16 sm:px-10 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 flex items-center gap-3 text-[15px] font-bold text-action-blue">
            <span className="h-[2px] w-8 bg-gradient-to-r from-action-deep to-accent-cyan" />
            Product ranges
          </p>
          <h2 className="text-3xl font-bold leading-tight tracking-tight text-action-deep sm:text-4xl">
            {introduction?.heading?.trim() || "Explore our categories"}
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted sm:text-lg">
            {introduction?.body?.trim() || "Browse our canned seafood ranges and see the available preparations."}
          </p>

          {ranges.length ? (
            <div className="mt-10">
              <ProductRangeCards ranges={ranges} />
            </div>
          ) : (
            <p className="mt-10 rounded-2xl border border-dashed border-border bg-white p-8 text-sm text-muted">
              Product categories will appear here when they are published in the
              admin.
            </p>
          )}
        </div>
      </section>

      <ProductExplorer ranges={ranges} />
      <TradeSection />
      <ContactFooter details={footer} />
    </main>
  );
}
