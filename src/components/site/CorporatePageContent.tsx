import Image from "next/image";

export type CorporateSection = {
  sectionKey: string;
  heading: string | null;
  subheading: string | null;
  body: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  sortOrder: number;
};

export default function CorporatePageContent({
  sections,
}: {
  sections: CorporateSection[];
}) {
  const visibleSections = sections.filter(
    (section) =>
      section.heading?.trim() || section.body?.trim() || section.imageUrl,
  );
  if (!visibleSections.length) return null;
  return (
    <div className="bg-background">
      {visibleSections.map((section, index) => {
        const paragraphs =
          section.body
            ?.split(/\n\s*\n/)
            .map((paragraph) => paragraph.trim())
            .filter(Boolean) ?? [];
        const image = section.imageUrl?.trim();
        return (
          <section
            key={section.sectionKey}
            className={`scroll-mt-24 px-6 py-14 sm:px-10 sm:py-20 ${index % 2 ? "bg-surface-secondary" : "bg-background"}`}
          >
            <div
              className={`mx-auto grid max-w-[1240px] items-center gap-9 ${image ? "lg:grid-cols-2 lg:gap-16" : ""}`}
            >
              <div className={image && index % 2 ? "lg:order-2" : ""}>
                <p className="mb-3 flex items-center gap-3 text-sm font-bold">
                  <span className="h-0.5 w-8 bg-gradient-to-r from-action-deep to-action-blue" />
                  <span className="bg-gradient-to-r from-action-deep to-action-blue bg-clip-text text-transparent">
                    {section.subheading?.trim() ||
                      section.sectionKey.replaceAll("-", " ")}
                  </span>
                </p>
                {section.heading?.trim() && (
                  <h2 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-action-deep sm:text-4xl">
                    {section.heading}
                  </h2>
                )}
                {paragraphs.map((paragraph, paragraphIndex) => (
                  <p
                    key={paragraphIndex}
                    className="mt-4 max-w-3xl text-base leading-7 text-foreground sm:text-lg"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
              {image && (
                <div
                  className={`relative min-h-[280px] overflow-hidden rounded-2xl bg-surface-secondary sm:min-h-[400px] ${index % 2 ? "lg:order-1" : ""}`}
                >
                  <Image
                    src={image}
                    alt={
                      section.imageAlt?.trim() ||
                      section.heading ||
                      "SIMAK corporate page image"
                    }
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 90vw, 45vw"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
