import { io } from "next/cache";
import { db } from "@/prisma/db";
import HomepageBanners, { type HomepageBannerItem } from "./HomepageBanners";

export default async function HomepageBannerContent() {
  await io();
  const publishedHighlights = await db.orm.public.HomepageHighlight.where({
    status: "PUBLISHED",
  })
    .orderBy((highlight) => highlight.sortOrder.asc())
    .all();

  const now = new Date();
  const banners: HomepageBannerItem[] = publishedHighlights
    .filter(
      (highlight) =>
        Boolean(highlight.imageUrl) &&
        (!highlight.startsAt || highlight.startsAt <= now) &&
        (!highlight.endsAt || highlight.endsAt >= now),
    )
    .map((highlight) => ({
      id: highlight.id,
      title: highlight.title,
      imageUrl: highlight.imageUrl!,
      imageAlt: highlight.imageAlt,
      ctaLabel: highlight.ctaLabel,
      ctaUrl: highlight.ctaUrl,
    }));

  return <HomepageBanners banners={banners} />;
}
