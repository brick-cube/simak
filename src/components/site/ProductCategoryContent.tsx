import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import CorporatePageHeader from "@/components/site/CorporatePageHeader";
import ProductRangeCards from "@/components/site/ProductRangeCards";
import { ContactFooter, type FooterDetails } from "@/components/site/home/ClosingSections";
import { getPublicProductRanges } from "@/lib/site-products";
import { db } from "@/prisma/db";

export default async function ProductCategoryContent({
  categorySlug,
}: {
  categorySlug: string;
}) {
  await io();
  const [ranges, siteSettings] = await Promise.all([
    getPublicProductRanges(),
    db.orm.public.SiteSetting.all(),
  ]);
  const range = ranges.find((item) => item.slug === categorySlug);
  if (!range) notFound();

  const otherRanges = ranges.filter((item) => item.id !== range.id);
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

  return (
    <main>
      <CorporatePageHeader
        title={range.name}
        navigationLabel="Our Products"
        excerpt={range.description || `Explore the SIMAK ${range.name} range.`}
        breadcrumbs={[{ label: "Products", href: "/products" }, { label: range.name }]}
        backLink={{ label: "Back to products", href: "/products" }}
      />

      <section className="bg-background px-6 py-14 sm:px-10 sm:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {range.products.map((product) => {
              const image = product.images[0];
              return (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-[24px] border border-border bg-white"
                >
                  <Link href={`/products/${encodeURIComponent(range.slug)}/${encodeURIComponent(product.slug)}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-2">
                  <div className="relative aspect-[9/5] overflow-hidden bg-[#dff2fb]">
                    {image ? (
                      <Image
                        src={image.url}
                        alt={image.altText || product.name}
                        fill
                        unoptimized
                        sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 31vw"
                        className="object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-muted">
                        Product image coming soon
                      </div>
                    )}
                  </div>
                  <h2 className="flex min-h-[72px] items-center justify-center px-4 py-4 text-center text-base font-semibold text-action-deep sm:text-lg">
                    {product.name}
                  </h2>
                  </Link>
                </article>
              );
            })}
          </div>
          {!range.products.length && (
            <p className="rounded-2xl border border-dashed border-border bg-white p-8 text-sm text-muted">
              Products in this range will appear here when they are published in
              the admin.
            </p>
          )}
        </div>
      </section>

      <section className="bg-surface-secondary px-6 py-14 sm:px-10 sm:py-20">
        <div className={`mx-auto grid max-w-7xl gap-12 ${range.preparations.length || range.cuts.length ? "lg:grid-cols-2 lg:gap-16" : "lg:grid-cols-1"}`}>
          {(range.preparations.length > 0 || range.cuts.length > 0) && (
            <div>
              {range.preparations.length > 0 && (
                <div>
                  <h2 className="text-3xl font-semibold leading-tight tracking-tight text-action-deep sm:text-4xl">
                    Available preparations
                  </h2>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {range.preparations.map((preparation, index) => (
                      <span
                        key={`${preparation}-${index}`}
                        className="inline-flex min-h-12 items-center rounded-full border border-border bg-white px-5 text-base text-foreground"
                      >
                        {preparation}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {range.cuts.length > 0 && (
                <div className={range.preparations.length > 0 ? "mt-8" : ""}>
                  <h3 className="text-2xl font-semibold text-action-deep">Cuts</h3>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {range.cuts.map((cut, index) => (
                      <span
                        key={`${cut}-${index}`}
                        className="inline-flex min-h-12 items-center rounded-full border border-border bg-white px-5 text-base text-foreground"
                      >
                        {cut}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="lg:pt-1">
            <h2 className="text-3xl font-semibold leading-tight tracking-tight text-action-deep sm:text-4xl">
              Trade and private label
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-foreground sm:text-lg">
              Ask us for specifications, pack sizes, case configurations and
              nutrition information.
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex min-h-14 items-center justify-center rounded-full bg-gradient-to-r from-action-deep to-action-blue px-8 text-base font-semibold text-white transition hover:-translate-y-0.5 hover:brightness-110"
            >
              Enquire about {range.name}
            </Link>
          </div>
        </div>
      </section>

      {otherRanges.length > 0 && (
        <section className="bg-background px-6 py-14 sm:px-10 sm:py-20">
          <div className="mx-auto max-w-7xl">
            <p className="mb-4 flex items-center gap-3 text-[15px] font-bold text-action-blue">
              <span className="h-[2px] w-8 bg-gradient-to-r from-action-deep to-accent-cyan" />
              More from SIMAK
            </p>
            <h2 className="text-3xl font-bold leading-tight tracking-tight text-action-deep sm:text-4xl">
              Other ranges
            </h2>
            <div className="mt-9">
              <ProductRangeCards ranges={otherRanges} />
            </div>
          </div>
        </section>
      )}

      <ContactFooter details={footer} showCta={false} />
    </main>
  );
}
