"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import type { PublicRangeProduct } from "./home/ProductExplorer";

export default function ProductDetailPanel({ product, rangeName, preparations, cuts, base }: {
  product: PublicRangeProduct; rangeName: string; preparations: string[]; cuts: string[]; base: string;
}) {
  const [imageIndex, setImageIndex] = useState(0);
  const [preparation, setPreparation] = useState(product.packingMedium ?? "");
  const [cut, setCut] = useState(product.cut ?? "");
  const [intent, setIntent] = useState("Request a quote");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);
  const image = product.images[imageIndex];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setSending(true);
    setStatus("");
    try {
      const response = await fetch("/api/product-enquiries", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, productSlug: product.slug, intent, preparation, cut }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not send your enquiry.");
      form.reset();
      setStatus("Your enquiry has been sent.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not send your enquiry.");
    } finally { setSending(false); }
  }

  function selectIntent(value: string) { setIntent(value); setStatus(""); }
  const linkStyle = "inline-flex min-h-12 items-center justify-center rounded-full border border-[#cbd7e1] bg-white px-6 py-3 text-sm font-semibold text-[#123c70] hover:border-[#123c70]";
  return <>
    <div className="grid items-start gap-7 lg:grid-cols-2 lg:gap-10">
      <div className="rounded-[20px] border border-[#d7e2e9] bg-white p-4 sm:p-7 lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-[#e5f1f7]">
          {image ? <Image src={image.url} alt={image.altText || product.name} fill unoptimized sizes="(max-width: 1024px) 90vw, 600px" className="object-contain" /> :
            <div className="absolute inset-0 grid place-items-center text-sm text-[#526477]">Product image coming soon</div>}
        </div>
        {product.images.length > 1 && <div className="mt-4 flex flex-wrap gap-2" aria-label="Product images">
          {product.images.map((item, index) => <button type="button" key={item.url + index} aria-label={`View image ${index + 1}`} aria-pressed={index === imageIndex}
            onClick={() => setImageIndex(index)} className={`relative size-16 overflow-hidden rounded-lg border-2 ${index === imageIndex ? "border-[#197cae]" : "border-[#d7e2e9]"}`}>
            <Image src={item.url} alt="" fill unoptimized sizes="64px" className="object-contain" />
          </button>)}
        </div>}
      </div>
      <div className="space-y-5">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#17678d]">SIMAK · {rangeName}</p>
          <h2 className="mt-3 text-[clamp(1.8rem,3vw,2.6rem)] font-semibold leading-[1.08] tracking-[-0.045em]">Product details</h2>
          {product.arabicName && <p lang="ar" dir="rtl" className="mt-3 text-left text-xl text-[#526477]">{product.arabicName}</p>}
        </div>
        {(product.packingMedium || preparations.length > 0) && <OptionGroup label="Packing medium" options={[...new Set([...(product.packingMedium ? [product.packingMedium] : []), ...preparations])]} value={preparation} onChange={setPreparation} />}
        {(product.cut || cuts.length > 0) && <OptionGroup label="Cut" options={[...new Set([...(product.cut ? [product.cut] : []), ...cuts])]} value={cut} onChange={setCut} />}
        <dl className="border-t border-[#cbd7e1]">
          {[["Species", product.species], ["Net weight", product.netWeight], ["Drained weight", product.drainedWeight], ["Cans per case", product.cansPerCase], ["Origin", product.origin]].filter(([, value]) => Boolean(value)).map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-b border-[#cbd7e1] py-3 text-base">
            <dt className="text-[#526477]">{label}</dt><dd className="font-semibold">{value}</dd>
          </div>)}
        </dl>
        {product.description && <p className="whitespace-pre-line leading-7 text-[#526477]">{product.description}</p>}
        <div className="flex flex-wrap gap-3">
          <a href="#enquire" onClick={() => selectIntent("Request a quote")} className="inline-flex min-h-12 items-center rounded-full bg-[#123c70] px-6 py-3 text-sm font-semibold text-white hover:bg-[#075a9b]">Request a quote</a>
          <a href={base + "/spec-sheet"} className={linkStyle}>Download spec sheet</a>
          <a href="#enquire" onClick={() => selectIntent("Private label")} className={linkStyle}>Private label</a>
        </div>
      </div>
    </div>
    <section id="enquire" className="scroll-mt-24 mt-10 rounded-[24px] border border-[#d5e4ed] bg-gradient-to-br from-[#e5f2f9] to-[#f4f8fb] p-5 text-[#12345c] sm:mt-12 sm:p-9">
      <div className="grid gap-7 lg:grid-cols-2 lg:gap-12">
        <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-[#17678d]">Trade enquiries</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">Private label, tailored to your market</h2>
          <p className="mt-3 leading-7 text-[#526477]">Discuss packaging and specifications for {product.name} with our team. Your selected preferences will be included.</p>
        </div>
        <form onSubmit={submit} className="space-y-4 rounded-2xl border border-[#d5e4ed] bg-white p-5 shadow-[0_8px_28px_rgba(18,60,112,0.06)] sm:p-6">
          <label className="grid gap-1 text-sm">Enquiry type<select value={intent} onChange={(event) => setIntent(event.target.value)} className={field}>
            <option>Request a quote</option><option>Private label</option>
          </select></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">Name<input name="name" required maxLength={120} placeholder="Your name" className={field} /></label>
            <label className="grid gap-1 text-sm">Email<input name="email" required type="email" maxLength={254} placeholder="Email address" className={field} /></label>
          </div>
          <label className="grid gap-1 text-sm">Company (optional)<input name="company" maxLength={180} placeholder="Company name" className={field} /></label>
          <label className="grid gap-1 text-sm">Message<textarea name="message" required rows={3} maxLength={5000} placeholder="Tell us about your requirements" className={field} /></label>
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <button disabled={sending} className="rounded-full bg-[#123c70] px-6 py-3 text-sm font-semibold text-white hover:bg-[#075a9b] disabled:opacity-60">{sending ? "Sending…" : "Send enquiry"}</button>
          {status && <p role="status" className="text-sm text-[#526477]">{status}</p>}
        </form>
      </div>
    </section>
  </>;
}

const field = "w-full rounded-lg border border-[#cbdbe4] bg-[#f8fbfd] px-3 py-2.5 text-sm text-[#12345c] placeholder:text-[#64748b] focus:border-[#197cae] focus:outline-none";

function OptionGroup({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (value: string) => void;
}) {
  return <fieldset><legend className="mb-2 text-sm font-semibold">{label}</legend>
    <div className="flex flex-wrap gap-2">{options.map((option) => <button key={option} type="button" aria-pressed={value === option}
      onClick={() => onChange(value === option ? "" : option)}
      className={`min-h-11 rounded-full border px-4 text-sm font-medium ${value === option ? "border-[#123c70] bg-[#123c70] text-white" : "border-[#cbd7e1] bg-white text-[#123c70]"}`}>
      {option}
    </button>)}</div>
  </fieldset>;
}
