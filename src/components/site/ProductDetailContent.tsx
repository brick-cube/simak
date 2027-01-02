import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { io } from "next/cache";
import ProductDetailPanel from "./ProductDetailPanel";
import SiteButton from "./SiteButton";
import SiteFooter from "./SiteFooter";
import CorporatePageHeader from "./CorporatePageHeader";
import { getPublicProductRanges } from "@/lib/site-products";
import { db } from "@/prisma/db";

export default async function ProductDetailContent({ categorySlug, productSlug }: {
  categorySlug: string; productSlug: string;
}) {
  await io();
  const [ranges, settingsRows] = await Promise.all([getPublicProductRanges(), db.orm.public.SiteSetting.all()]);
  const range = ranges.find((item) => item.slug === categorySlug);
  const product = range?.products.find((item) => item.slug === productSlug);
  if (!range || !product) notFound();
  const settings = Object.fromEntries(settingsRows.map((row) => [row.key, row.value]));
  const base = `/products/${encodeURIComponent(range.slug)}/${encodeURIComponent(product.slug)}`;
  const related = range.products.filter((item) => item.id !== product.id);

  return <main className="bg-[#f4f7fb] text-[#12345c]">
    <CorporatePageHeader title={product.name} navigationLabel={product.name} excerpt={product.summary}
      breadcrumbs={[
        { label: "Products", href: "/products" },
        { label: range.name, href: `/products/${encodeURIComponent(range.slug)}` },
        { label: product.name },
      ]} />
    <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 sm:py-12">
      <ProductDetailPanel product={product} rangeName={range.name} preparations={range.preparations} cuts={range.cuts} base={base} />
    </div>
    {related.length > 0 && <section className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl font-semibold tracking-tight">More in {range.name}</h2>
        <SiteButton href={`/products/${encodeURIComponent(range.slug)}`} variant="outline">View range</SiteButton>
      </div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((item) => <Link key={item.id} href={`/products/${encodeURIComponent(range.slug)}/${encodeURIComponent(item.slug)}`} className="overflow-hidden rounded-2xl border border-border bg-white hover:shadow-md">
          <div className="relative aspect-video bg-[#dff2fb]">{item.images[0] && <Image src={item.images[0].url} alt={item.images[0].altText || item.name} fill unoptimized sizes="(max-width: 640px) 90vw, 33vw" className="object-contain" />}</div>
          <p className="p-4 font-semibold">{item.name} <span aria-hidden="true">→</span></p>
        </Link>)}
      </div>
    </section>}
    <SiteFooter showCta={false} details={{
      company: settings.company_name || "International Sea Food Company (SAOC)",
      address: settings.contact_address || "Duqm, Sultanate of Oman",
      email: settings.contact_email || "sales@isfc.om",
      phone: settings.contact_phone || "+968 9138 4383",
      text: settings.footer_text,
    }} />
  </main>;
}
